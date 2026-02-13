'use server';

import {convertPhonePattern} from '@/lib/server/services/convert-phone-pattern';
import {getDayOfWeek, now} from '@internationalized/date';
import {PALETTE_API_ENDPOINT, SLACK_WEBHOOK_URL_SEYE, WEBHOOK_SECRET} from '@/lib/constants';
import {z} from 'zod/v4';
import {
    sendBookingRequestNotificationByPalette
} from '@/lib/server/services/send-booking-request-notification';
import {sendBookingConfirmedEmailWithIcs} from '@/lib/server/services/send-email';
import {
    buildBookingConfirmedEmailContentByPalette
} from '@/lib/server/services/compose-booking-confirmed-email';
import {getTranslations} from 'next-intl/server';
import {db} from '@/lib/db';
import {simple_service} from '@/lib/db/schema';
import {eq} from 'drizzle-orm';
import {v4 as uuidv4} from 'uuid';
import {getAdLanding} from '@/lib/server/actions/get-ad-landings';
import {saveReservation} from '@/lib/server/services/save-reservation';
import {getPaletteText, Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";

const appointmentSchema = z.object({
  date: z.iso.date(),
  time: z.iso.time({ precision: -1 }),
  name: z.string().min(2).max(64),
  birthDate: z.iso.date(),
  email: z.email(),
  countryCode: z.string().length(2),
  phone: z.string().min(7).max(20).regex(/^[0-9]+$/),
  requests: z.string().max(1000).optional(),
  serviceId: z.string().optional(),
  landingId: z.number().optional(),
});

type AppointmentResponse =
  | { ok: false; errors: Record<string, string> }
  | { ok: true; data: { appointmentId: string } };

export async function makeAppointmentSimpleByPalette(merchant: PaletteGoogleMerchant, param: z.infer<typeof appointmentSchema>, locale: Locale): Promise<AppointmentResponse> {
    const t = await getTranslations({locale, namespace: 'make_appointment'});
    const validationResult = appointmentSchema.safeParse(param);
    if (!validationResult.success) {
        console.error('Failed to validate appointment:', validationResult.error);
        const errors = validationResult.error.flatten().fieldErrors;
        return {
            ok: false,
            errors: Object.fromEntries(
                Object.keys(errors).map((key) => [key, errors[key as keyof typeof errors]?.[0] || '']),
            ),
        };
    }

    let effectiveScheduleId = Number(merchant.scheduleId);
    let effectiveTreatment: string | undefined = undefined;
    let source: string | undefined = undefined;

    if (param.serviceId) {
        const resp = await db.query.simple_service.findFirst({
            where: eq(simple_service.id, parseInt(param.serviceId)),
        });
        if (resp) {
            effectiveScheduleId = resp.schedule_id;
            effectiveTreatment = resp.service_name;
            source = 'KAKAO'
        }
    } else if (param.landingId) {
        const resp = await getAdLanding(Number(merchant.hospitalId), param.landingId);
        if (resp) {
            effectiveScheduleId = resp.schedule_id;
            effectiveTreatment = resp.name;
            source = 'AD_LANDING'
        }
    }

    let convertedPhone: string | undefined;
    try {
        convertedPhone = convertPhonePattern(param.countryCode, param.phone).e164;
    } catch (e) {
        console.error('Failed to convert phone number:', e);
        return {
            ok: false,
            errors: {
                phone: t('error_invalid_phone'),
            },
        };
    }

    const contact = convertedPhone ?? `${param.countryCode} ${param.phone}`;

    const appointeeId = uuidv4();
    const body = {
        scheduleId: String(effectiveScheduleId),
        patient: {
          id: appointeeId,
          name: param.name,
          phone: convertedPhone,
          birthDate: param.birthDate,
        },
        dateTime: param.date + 'T' + param.time,
        status: determineReservationStatus(param.date),
        requestMessage: buildRequestMessage({
            requests: param.requests,
            locale,
            treatment: effectiveTreatment,
            name: param.name,
            birthDate: param.birthDate,
            email: param.email,
            countryCode: param.countryCode,
            phoneOriginal: param.phone,
            phoneE164: convertedPhone,
        }),
        treatments: effectiveTreatment ? [effectiveTreatment] : [],
        meta: {
            type: 'RESERVE-WITH-KAKAO',
            appointeeId,
            appointeeName: param.name,
            appointeeEmail: param.email,
            appointeeCountryCode: param.countryCode,
            appointeeMobile: convertedPhone,
            appointeeLanguage: locale,
            createdAt: now('UTC').toAbsoluteString(),
            requestRaw: param.requests ?? undefined,
        },
    };

    try {
        const url = new URL(
            `/planner/v1/google/${merchant.hospitalId}/plan`,
            PALETTE_API_ENDPOINT
        );
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${WEBHOOK_SECRET}`,
            },
            body: JSON.stringify(body),
        });
        const data = await response.json();

        if (!response.ok) {
            if (data.body?.code === 1011) {
                return {
                    ok: false,
                    errors: {
                        time: t('error_time_not_available'),
                    },
                };
            }
            console.error('Failed to make appointment:', data);
            throw new Error(`Failed to make appointment: ${response.status}`);
        }
        console.log('Successfully made appointment:', data);

        await saveReservation({
            source,
            paletteHospitalId: Number(merchant.hospitalId),
            scheduleId: effectiveScheduleId,
            appointeeId,
            date: param.date,
            time: param.time,
            status: body.status,
            treatments: body.treatments as string[] | undefined,
            requestMessage: body.requestMessage,
            name: param.name,
            birthDate: param.birthDate,
            email: param.email,
            countryCode: param.countryCode,
            phoneOriginal: param.phone,
            phoneE164: convertedPhone,
            simpleServiceId: param.serviceId ? parseInt(param.serviceId, 10) : undefined,
            landingId: param.landingId,
            meta: body.meta as Record<string, unknown>,
            plannerAppointmentId: data?.id,
        });

        if (body.status === 'CONFIRMED') {
            const {subject, data: emailData, ics} = await buildBookingConfirmedEmailContentByPalette({
                locale,
                merchant,
                name: param.name,
                date: param.date,
                time: param.time,
                attendeeEmail: param.email,
                contact,
                treatments: (body.treatments as string[] | undefined),
                requestMessage: param.requests ?? undefined,
            });

            await sendBookingConfirmedEmailWithIcs({
                to: param.email,
                cc: merchant.email ?? undefined,
                replyTo: merchant.email ?? undefined,
                subject,
                data: emailData,
                ics,
            });
        } else {
            await sendBookingRequestNotificationByPalette({
                merchant,
                email: param.email,
                name: param.name,
                contact,
                date: param.date,
                time: param.time,
                selectedProduct: effectiveTreatment ?? undefined,
                requestMessage: param.requests ?? undefined,
                locale,
            });
        }
        await sendSlackNotificationByPalette(merchant, param, locale);

        return {
            ok: true,
            data: {
                appointmentId: data?.appointmentId,
            },
        };
    } catch (e) {
        console.error('Failed to make appointment:', e);
        throw new Error(t('error_failed_to_make_appointment'));
    }
}

async function sendSlackNotificationByPalette(merchant: PaletteGoogleMerchant, param: z.infer<typeof appointmentSchema>, locale: Locale) {
    try {
        const slackWebhookUrl = SLACK_WEBHOOK_URL_SEYE;

        if (!slackWebhookUrl) {
            console.warn('SLACK_WEBHOOK_URL_SEYE not configured');
            return;
        }

        let serviceName = null;
        if (param.serviceId) {
            const service = await db.query.simple_service.findFirst({
                where: eq(simple_service.id, parseInt(param.serviceId)),
            });
            serviceName = service?.service_name;
        } else if (param.landingId) {
            const resp = await getAdLanding(Number(merchant.hospitalId), param.landingId);
            if (resp) {
                serviceName = resp.name;
            }
        }

        const merchantName = getPaletteText(merchant.merchantName, locale) || 'Unknown';

        const message = {
            text: `새로운 예약이 접수되었습니다! 🎉`,
            blocks: [
                {
                    type: 'section',
                    text: {
                        type: 'mrkdwn',
                        text: `*새로운 예약이 접수되었습니다!* 🎉`,
                    },
                },
                {
                    type: 'section',
                    fields: [
                        {
                            type: 'mrkdwn',
                            text: `*병원:*\n${merchantName}`,
                        },
                        {
                            type: 'mrkdwn',
                            text: `*예약자:*\n${param.name}`,
                        },
                        ...(serviceName ? [{
                            type: 'mrkdwn',
                            text: `*서비스:*\n${serviceName}`,
                        }] : []),
                        {
                            type: 'mrkdwn',
                            text: `*날짜:*\n${param.date}`,
                        },
                        {
                            type: 'mrkdwn',
                            text: `*시간:*\n${param.time}`,
                        },
                        {
                            type: 'mrkdwn',
                            text: `*이메일:*\n${param.email}`,
                        },
                        {
                            type: 'mrkdwn',
                            text: `*전화번호:*\n${param.phone}`,
                        },
                    ],
                },
            ],
        };

        if (param.requests) {
            message.blocks.push({
                type: 'section',
                text: {
                    type: 'mrkdwn',
                    text: `*요청사항:*\n${param.requests}`,
                },
            });
        }

        await fetch(slackWebhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });
    } catch (e) {
        console.error('Failed to send Slack notification:', e);
        // Don't throw - Slack notification failure shouldn't fail the appointment
    }
}

function buildRequestMessage(params: {
  requests?: string;
  locale: string;
  treatment?: string | string[];
  name: string;
  birthDate: string;
  email: string;
  countryCode: string;
  phoneOriginal: string;
  phoneE164?: string;
}) {
  const {
    requests,
    locale,
    treatment,
    name,
    birthDate,
    email,
    countryCode,
    phoneOriginal,
    phoneE164,
  } = params;

  const treatmentText = Array.isArray(treatment) ? treatment.join(', ') : treatment;
  const contact = phoneE164 ?? `${countryCode} ${phoneOriginal}`;
  const lines = [
    requests ? `📝 요청사항: ${requests}` : null,
    treatmentText ? `💊 선택상품: ${treatmentText}` : null,
    `👤 이름: ${name}`,
    `🎂 생년월일: ${birthDate}`,
    `📧 이메일: ${email}`,
    `📱 연락처: ${contact}`,
    `🌐 언어: ${locale}`,
    `🏳️ 국가코드: ${countryCode}`,
  ].filter((line): line is string => Boolean(line));

  return lines.join('\n');
}

function determineReservationStatus(reservationDate: string): 'REQUESTED' | 'CONFIRMED' {
  const nowDate = now('Asia/Seoul');
  const todayString = `${nowDate.year}-${String(nowDate.month).padStart(2, '0')}-${String(nowDate.day).padStart(2, '0')}`;
  if (reservationDate === todayString) {
    return 'CONFIRMED';
  }

  const tomorrowDate = nowDate.add({ days: 1 });
  const tomorrowString = `${tomorrowDate.year}-${String(tomorrowDate.month).padStart(2, '0')}-${String(tomorrowDate.day).padStart(2,
    '0')}`;
  if (reservationDate === tomorrowString) {
    const currentHour = nowDate.hour;
    const currentDayOfWeek = getDayOfWeek(nowDate, 'en-US');
    console.log(`currentHour: ${currentHour}, currentDayOfWeek: ${currentDayOfWeek}`);
    if (currentDayOfWeek === 0 || currentDayOfWeek === 6) {
      return currentHour >= 18 ? 'CONFIRMED' : 'REQUESTED';
    } else {
      return currentHour >= 20 ? 'CONFIRMED' : 'REQUESTED';
    }
  }
  return 'REQUESTED';
}
