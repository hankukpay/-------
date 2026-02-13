import React from 'react';
import { AppointmentCreateFormBlock } from '@/app/(homepage)/[locale]/appointments/appointment-create-form.block';
import { DR_PALETTE_HOSPITAL_ID } from '@/app/libs/constants';

export default async function Page() {
  return <AppointmentCreateFormBlock hospitalId={DR_PALETTE_HOSPITAL_ID} />;
}
