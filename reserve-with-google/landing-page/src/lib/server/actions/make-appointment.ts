'use server';

import {convertPhonePattern} from '@/lib/server/services/convert-phone-pattern';
import {now} from '@internationalized/date';
import {
    GOOGLE_CONVERSION_TRACKING_ENDPOINT,
    GOOGLE_PARTNER_ID,
    PALETTE_API_ENDPOINT,
    SLACK_WEBHOOK_URL_GOOGLE,
    WEBHOOK_SECRET
} from '@/lib/constants';
import {z} from 'zod/v4';
import {cookies} from 'next/headers';
import {getTranslations} from 'next-intl/server';
import {v4 as uuidv4} from 'uuid';
import {saveReservation} from '@/lib/server/services/save-reservation';
import {
    sendBookingRequestNotificationByPalette
} from '@/lib/server/services/send-booking-request-notification';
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
  serviceId: z.string().nullable(),
});

type AppointmentResponse =
  | { ok: false; errors: Record<string, string> }
  | { ok: true; data: { appointmentId: string } };

export async function makeAppointmentByPalette(merchant: PaletteGoogleMerchant, param: z.infer<typeof appointmentSchema>, locale: Locale, serviceName?: string): Promise<AppointmentResponse> {
    console.log(`[makeAppointment] Received appointment request. param: ${JSON.stringify(param)}, locale: ${locale}`);
    const t = await getTranslations({ locale, namespace: 'make_appointment' });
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
        scheduleId: merchant.scheduleId,
        patient: {
            id: appointeeId,
            name: param.name,
            phone: convertedPhone,
            birthDate: param.birthDate,
        },
        dateTime: param.date + 'T' + param.time,
        status: 'REQUESTED',
        requestMessage: buildRequestMessage({
            requests: param.requests ?? undefined,
            locale,
            treatment: serviceName,
            name: param.name,
            birthDate: param.birthDate,
            email: param.email,
            countryCode: param.countryCode,
            phoneOriginal: param.phone,
            phoneE164: convertedPhone,
        }),
        treatments: serviceName ? [serviceName] : [],
    meta: {
        type: 'RESERVE-WITH-GOOGLE',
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

    console.log(`[makeAppointment] Sending request to planner-api. body: ${JSON.stringify(body)}`);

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
            source: 'GOOGLE',
            paletteHospitalId: Number(merchant.hospitalId),
            scheduleId: Number(merchant.scheduleId),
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
            meta: body.meta as Record<string, unknown>,
            plannerAppointmentId: data?.id,
        });

        await sendConversionData();
        await sendBookingRequestNotificationByPalette({
            merchant,
            email: param.email,
            name: param.name,
            contact,
            date: param.date,
            time: param.time,
            selectedProduct: serviceName ?? undefined,
            requestMessage: param.requests ?? undefined,
            locale,
        });
        await sendSlackNotificationByPalette(merchant, param, locale, serviceName);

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

async function sendConversionData() {
  const cookieStore = await cookies();
  const rwgToken = cookieStore.get('_rwgToken')?.value;
  // const originalMerchantId = cookieStore.get('_merchantId')?.value;

  if (!rwgToken) {
    return;
  }

  const partnerId = GOOGLE_PARTNER_ID;
  if (!partnerId) {
    console.warn('GOOGLE_PARTNER_ID is not set. Skipping conversion tracking.');
    return;
  }

  const merchantChanged = '2';
  // if (originalMerchantId && parseInt(originalMerchantId, 10) !== currentMerchantId) {
  //   merchantChanged = '1';
  // }

  const endpoint = GOOGLE_CONVERSION_TRACKING_ENDPOINT;
  const body = {
    conversion_partner_id: partnerId,
    rwg_token: decodeURIComponent(rwgToken),
    merchant_changed: merchantChanged,
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.error(`Failed to send conversion data to Google. Status: ${response.status}. Body: ${await response.text()}`);
    } else {
      console.log('Successfully sent conversion data to Google.');
    }
  } catch (e) {
    console.error('Error sending conversion data to Google:', e);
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

async function sendSlackNotificationByPalette(merchant: PaletteGoogleMerchant, param: z.infer<typeof appointmentSchema>, locale: Locale, serviceName?: string) {
    try {
        const slackWebhookUrl = SLACK_WEBHOOK_URL_GOOGLE;

        if (!slackWebhookUrl) {
            console.warn('SLACK_WEBHOOK_URL_GOOGLE not configured.');
                return;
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
                            text: `*국가코드:*\n${param.countryCode}`,
                        },
                        {
                            type: 'mrkdwn',
                            text: `*전화번호:*\n${param.phone}`,
                        },
                    ],
                },
                ...(param.requests ? [{
                    type: 'section',
                    text: {
                        type: 'mrkdwn',
                        text: `*요청사항:*\n${param.requests}`,
                    },
                }] : []),
            ],
        };

        await fetch(slackWebhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });
    } catch (e) {
        console.error('Failed to send slack notification:', e);
    }
}
