import React from 'react';
import { UpcomingAppointmentsBlock } from '@/app/(homepage)/[locale]/appointments/upcoming/upcoming-appointments.block';
import { confirmPhoneVerification } from '@/app/libs/action/user.actions';
import { getTranslations } from 'next-intl/server';

export default async function Page() {
  await confirmPhoneVerification();
  const t = await getTranslations('MyPage');
  return (
    <div className="min-h-[calc(100vh-334px)] bg-gray-10 lg:min-h-[calc(100vh-182px)]">
      <p className="w-full pb-5 pt-6 text-center text-base font-bold lg:pb-[40px] lg:pt-[60px] lg:text-2xl">{t('appointments')}</p>
      <UpcomingAppointmentsBlock />
    </div>
  );
}
