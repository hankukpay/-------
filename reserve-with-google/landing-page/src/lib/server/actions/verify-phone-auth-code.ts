'use server';

import { db } from '@/lib/db';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { authCodes } from '@/lib/db/schema';
import { getTranslations } from 'next-intl/server';
import { convertPhonePattern } from '@/lib/server/services/convert-phone-pattern';

const AUTH_CODE_TTL_MINUTES = 5;

export async function verifyPhoneAuthCode(countryCode: string, phone: string, code: string, locale: string) {
  const t = await getTranslations({ locale, namespace: 'verify_auth_code' });
  
  try {
    const phonePattern = convertPhonePattern(countryCode, phone);
    const formattedPhone = phonePattern.e164;

    const verificationRecord = await db.query.authCodes.findFirst({
      where: and(
        eq(authCodes.email, formattedPhone),
        gt(authCodes.created_at, sql`NOW() - INTERVAL '${sql.raw(AUTH_CODE_TTL_MINUTES.toString())} minutes'`),
        eq(authCodes.confirmed, false)
      ),
      orderBy: [desc(authCodes.created_at)],
    });

    if (!verificationRecord) {
      return { success: false, error: t('error_code_not_found') };
    }

    if (verificationRecord.code !== code) {
      return { success: false, error: t('error_invalid_code') };
    }

    return { success: true };
  } catch (error) {
    console.error(`Failed to verify phone auth code for ${phone}: ${error}`);
    return { success: false, error: t('error_verification_failed') };
  }
}
