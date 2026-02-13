import React from 'react';
import { AppointmentCompletedBlock } from '@/app/(homepage)/[locale]/appointments/appointment-completed.block';

// TODO 예약 완료 화면 데이터 연동
// TODO i18n 적용
export default async function Page() {
  return (
    <div className="w-full lg:h-screen lg:bg-gray-10 lg:pt-[60px]">
      <AppointmentCompletedBlock />
    </div>
  );
}
