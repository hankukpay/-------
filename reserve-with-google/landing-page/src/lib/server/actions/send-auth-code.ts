'use server';

import { db } from '@/lib/db';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { authCodes } from '@/lib/db/schema';
import { randomInt } from 'node:crypto';
import { sendAuthCodeEmail } from '@/lib/server/services/send-email';
import { getTranslations } from 'next-intl/server';

const RESEND_DELAY_SECONDS = 5;
const VALIDITY_MINUTES = 5;

export async function sendAuthCode(email: string, locale: string) {
  const t = await getTranslations({ locale, namespace: 'auth_code_email' });
  try {
    const latestCode = await db.query.authCodes.findFirst({
      where: and(
        eq(authCodes.email, email),
        gt(authCodes.created_at, sql`NOW() - INTERVAL '${sql.raw(RESEND_DELAY_SECONDS.toString())} seconds'`),
      ),
      orderBy: [desc(authCodes.created_at)],
    });

    if (latestCode) {
      return { success: false, error: t('error_resend_wait', { seconds: RESEND_DELAY_SECONDS }) };
    }

    const authCode = randomInt(100000, 1000000).toString();
    await db.insert(authCodes).values({
      email,
      code: authCode,
      created_at: sql`NOW()`,
    });

    await sendAuthCodeEmail({
      to: email,
      subject: t('email_subject'),
      data: {
        authCode: authCode,
        authCodeLabel: t('auth_code_label'),
        footer: t('footer'),
        heading: t('heading'),
        ignoreIfNotRequested: t('ignore_if_not_requested'),
        instruction: t('instruction'),
        locale: locale,
        requestNew: t('request_new'),
        title: t('title'),
        validityNoticePrefix: t('validity_notice_prefix'),
        validityMinutes: VALIDITY_MINUTES.toString(),
        validityNoticeUnit: t('validity_notice_unit'),
        validityNoticeSuffix: t('validity_notice_suffix'),
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Failed to send auth code to ${email}: ${error}`);
    return { success: false, error: t('error_failed_to_send') };
  }
}
