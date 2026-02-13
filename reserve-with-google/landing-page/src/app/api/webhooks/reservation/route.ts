import {isAuthorized} from "@/lib/utils/authorize";
import {NextRequest, NextResponse} from 'next/server';
import {WEBHOOK_SECRET} from '@/lib/constants';
import {db} from '@/lib/db';
import {reservations} from '@/lib/db/schema';
import {and, eq} from 'drizzle-orm';
import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import {sendBookingConfirmedEmailWithIcs} from '@/lib/server/services/send-email';
import {buildBookingConfirmedEmailContentByPalette} from '@/lib/server/services/compose-booking-confirmed-email';
import {isLocale} from '@/lib/server/actions/type';

type ReservationWebhookPayload = {
    id: string; // planner appointment id
    scheduleId: string;
    dateTime: string; // e.g. 2025-09-02T11:45
    status: string; // REQUESTED | CONFIRMED | CANCELLED ...
    treatments?: string[];
    requestMessage?: string | null;
    cancelInfo?: unknown;
    createdAt: string;
    updatedAt: string;
    meta?: {
        type?: string;
        appointeeId?: string;
        appointeeName?: string;
        appointeeEmail?: string;
        appointeeCountryCode?: string;
        appointeeMobile?: string;
        appointeeLanguage?: string; // 'ko' | 'en' | 'ja' | 'zh'
        createdAt?: string;
        [key: string]: unknown;
    };
    [key: string]: unknown;
};

export async function POST(request: NextRequest) {
    try {
        if (!WEBHOOK_SECRET) {
            return NextResponse.json({error: 'Server not configured: WEBHOOK_SECRET is missing'}, {status: 500});
        }

        if (!isAuthorized(request, WEBHOOK_SECRET)) {
            return NextResponse.json({error: 'Unauthorized'}, {status: 401});
        }

        let body: ReservationWebhookPayload | null = null;
        try {
            body = (await request.json()) as ReservationWebhookPayload;
        } catch {
            return NextResponse.json({error: 'Invalid JSON'}, {status: 400});
        }

        // Avoid logging the secret header.
        const safeHeaders: Record<string, string> = {};
        request.headers.forEach((value, key) => {
            if (key.toLowerCase() !== 'authorization') {
                safeHeaders[key] = value;
            }
        });

        console.log(
            JSON.stringify(
                {
                    source: 'webhook_reservation',
                    body,
                    headers: safeHeaders,
                },
                null,
                2,
            ),
        );

        // Only handle: if current DB status is REQUESTED and webhook status is CONFIRMED
        if (!body?.id || !body?.status) {
            return NextResponse.json({ok: false, reason: 'Missing id or status'}, {status: 400});
        }

        if (body.status !== 'CONFIRMED') {
            // Not our concern; ack safely
            return NextResponse.json({ok: true, skipped: true}, {status: 200});
        }

        // Find reservation by planner appointment id; fallback to appointeeId if present
        const target = await db.query.reservations.findFirst({
            where: and(
                eq(reservations.planner_appointment_id, body.id),
                eq(reservations.status, 'REQUESTED'),
            ),
        });

        if (!target) {
            console.warn('[webhook_reservation] No matching reservation in REQUESTED status was found.');
            return NextResponse.json({
                ok: true,
                skipped: true,
                reason: 'not_found_or_already_processed'
            }, {status: 200});
        }

        // Update status to CONFIRMED
        await db
            .update(reservations)
            .set({status: 'CONFIRMED'})
            .where(and(
                eq(reservations.id, target.id),
                eq(reservations.status, 'REQUESTED'),
            ));

        // Prepare and send booking-confirmed email
        try {
            const rawLocale = body.meta?.appointeeLanguage ?? '';
            const locale = isLocale(rawLocale) ? rawLocale : 'ko';
            const merchant = await getMerchantFromPalette(target.palette_hospital_id);
            const contact = target.phone_e164 ?? `${target.country_code} ${target.phone_original}`;
            const requestMessage =
                typeof target.meta?.requestRaw === 'string'
                    ? target.meta.requestRaw
                    : target.request_message ?? undefined;
            if (!merchant) {
                console.warn('[webhook_reservation] Palette merchant not found for confirmed email.', {
                    paletteHospitalId: target.palette_hospital_id,
                });
            } else {
                const {subject, data, ics} = await buildBookingConfirmedEmailContentByPalette({
                    locale,
                    merchant,
                    name: target.name,
                    date: target.reservation_date,
                    time: target.reservation_time,
                    attendeeEmail: target.email,
                    treatments: Array.isArray(target.treatments) ? (target.treatments as unknown as string[]) : undefined,
                    contact,
                    requestMessage,
                });

                await sendBookingConfirmedEmailWithIcs({
                    to: target.email,
                    cc: merchant.email ?? undefined,
                    replyTo: merchant.email ?? undefined,
                    subject,
                    data,
                    ics,
                });
            }
        } catch (emailError) {
            console.error('[webhook_reservation] Failed to send booking confirmed email:', emailError);
            // Do not fail webhook; acknowledge success after DB update
        }

        return NextResponse.json({ok: true, updated: true}, {status: 200});
    } catch (err) {
        console.error('Webhook processing error:', err);
        return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
    }
}
