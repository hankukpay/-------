'use server';

import {db} from '@/lib/db';
import {and, desc, eq, gt, sql} from 'drizzle-orm';
import {authCodes} from '@/lib/db/schema';
import {randomInt} from 'node:crypto';
import {getTranslations} from 'next-intl/server';
import {convertPhonePattern} from '@/lib/server/services/convert-phone-pattern';
import {TOAST_SMS_APP_KEY, TOAST_SMS_BASE_URL, TOAST_SMS_SECRET_KEY, TOAST_SMS_SEND_NO} from '@/lib/constants';
import {v4 as uuidv4} from 'uuid';
import {PhoneNumberUtil} from 'google-libphonenumber';

const RESEND_DELAY_SECONDS = 5;
const phoneUtils = PhoneNumberUtil.getInstance();

export async function sendPhoneAuthCode(merchantName: string, countryCode: string, phone: string, locale: string) {
  const t = await getTranslations({ locale, namespace: 'auth_code_email' });
  
  try {
    const phonePattern = convertPhonePattern(countryCode, phone);
    const formattedPhone = phonePattern.e164;

    const latestCode = await db.query.authCodes.findFirst({
      where: and(
        eq(authCodes.email, formattedPhone),
        gt(authCodes.created_at, sql`NOW() - INTERVAL '${sql.raw(RESEND_DELAY_SECONDS.toString())} seconds'`),
      ),
      orderBy: [desc(authCodes.created_at)],
    });

    if (latestCode) {
      return { success: false, error: t('error_resend_wait', { seconds: RESEND_DELAY_SECONDS }) };
    }

    const merchantTitle = merchantName || t('email_company_name');

    const authCode = randomInt(100000, 1000000).toString();
    await db.insert(authCodes).values({
      email: formattedPhone,
      code: authCode,
      created_at: sql`NOW()`,
    });

    const groupKey = uuidv4();
    const smsContent = `[${merchantTitle}] ${t('auth_code_label')}: ${authCode}`;
    
    const smsPayload = {
      sendNo: TOAST_SMS_SEND_NO,
      body: smsContent,
      senderGroupingKey: groupKey,
      recipientList: [{
        recipientNo: phonePattern.national.replace(/\D/g, ''),
        countryCode: phoneUtils.getCountryCodeForRegion(countryCode),
        recipientGroupingKey: `${groupKey}-0`,
      }],
      useConversion: false,
    };

    const response = await fetch(`${TOAST_SMS_BASE_URL}/sms/v3.0/appKeys/${TOAST_SMS_APP_KEY}/sender/auth/sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Secret-Key': TOAST_SMS_SECRET_KEY,
      },
      body: JSON.stringify(smsPayload),
    });

    const result = await response.json();
    
    if (!response.ok || !result.header?.isSuccessful) {
      console.error(`Failed to send SMS to ${formattedPhone}: ${JSON.stringify(result)}`);
      return { success: false, error: t('error_failed_to_send') };
    }

    return { success: true };
  } catch (error) {
    console.error(`Failed to send phone auth code to ${phone}: ${error}`);
    return { success: false, error: t('error_failed_to_send') };
  }
}
