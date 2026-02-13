'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { Text } from '@/app/component/atom/text';
import CalendarIcon from '@/assets/icons/ic-calendar.svg';
import CheckIcon from '@/assets/icons/ic-check.svg';
import React, { ReactNode } from 'react';
import CartIcon from '@/assets/icons/ic-cart.svg';
import { useTranslations } from 'next-intl';

export function HomeAppointmentBlock() {
  const t = useTranslations('HomeAppointmentBlock');
  return (
    <AdaptiveBox className="relative bg-gray-10">
      <div className="relative mx-auto h-[536px] lg:h-[456px] lg:py-[80px]">
        <Text className="pb-[20px] pt-10 text-center text-base font-bold text-black lg:text-2xl" value={t('easyBooking')} />
        <div className="grid lg:flex lg:justify-between lg:gap-x-[80px]">
          <IconWithDes title={t('addProcedure')} description={t('addProcedureDescription')}>
            <CartIcon className="size-full fill-black" />
          </IconWithDes>
          <IconWithDes title={t('selectDate')} description={t('selectDateDescription')}>
            <CalendarIcon className="size-full" />
          </IconWithDes>
          <IconWithDes title={t('confirmBooking')} description={t('confirmBookingDescription')}>
            <CheckIcon className="size-full" />
          </IconWithDes>
        </div>
      </div>
    </AdaptiveBox>
  );
}

type IconWithDesProps = {
  children: ReactNode;
  title: string;
  description: string;
};

function IconWithDes(props: IconWithDesProps) {
  return (
    <div className="grid h-[124px] place-items-center py-[15px] lg:h-[146px] lg:w-[150px]">
      <div className="size-8">{props.children}</div>
      <Text className="pt-2 text-center text-base font-bold text-black lg:pt-4 lg:text-2xl" value={props.title} />
      <Text className="pt-2 text-center text-sm text-gray-50" value={props.description} />
    </div>
  );
}
