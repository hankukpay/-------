import React from 'react';
import { AppointmentEditForm } from '@/app/(homepage)/[locale]/appointments/appointment-edit-form.block';
import { getAppointment } from '@/app/libs/action/appointment.actions';
import { confirmPhoneVerification } from '@/app/libs/action/user.actions';
import { getTranslations } from 'next-intl/server';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  await confirmPhoneVerification();
  const appointment = await getAppointment(params.id);
  const t = await getTranslations('EditAppointmentPage');
  return (
    <div className="lg:bg-gray-10">
      <p className="w-full pb-5 pt-6 text-center text-base font-bold lg:pb-[40px] lg:pt-[60px] lg:text-2xl">{t('rescheduleAppointment')}</p>
      <AppointmentEditForm target={appointment} />
    </div>
  );
}
