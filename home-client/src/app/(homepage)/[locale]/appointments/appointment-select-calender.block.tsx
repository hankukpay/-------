'use client';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import { fromDate, today } from '@internationalized/date';
import React from 'react';
import * as _ from 'lodash';
import { Calendar } from '@/app/component/atom/calendar';
import { IsInRange } from '@/app/libs/utils';
import dayjs from 'dayjs';
import clsx from 'clsx';

type AppointmentFormBlockProps = {
  className?: string;
};

const base = 'mx-auto h-full w-[345px] bg-white py-6 pt-2.5 lg:w-[800px] lg:px-[30px] lg:py-[40px]';

export function AppointmentSelectCalenderBlock(props: AppointmentFormBlockProps) {
  const t = useTranslations('AppointmentFormBlock');
  const {
    isEventAll,
    isEventSome,
    isDateUnavailable,
    isInValidDate,
    calenderSelectedDate,
    selectedProducts,
    setCalenderSelectedDate,
    setCalendarSelectedTime,
    isLoadingAvailableDates,
  } = useStore();
  const now = today('Asia/Seoul');
  const isInEventRange = InEventRange();
  const preset = calenderSelectedDate ? fromDate(calenderSelectedDate, 'Asia/Seoul') : fromDate(now.toDate('Asia/Seoul'), 'Asia/Seoul');

  return (
    <div className={clsx(props.className, base)}>
      <div className="relative">
        {isLoadingAvailableDates && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-md bg-white/70 backdrop-blur-sm">
            <p className="text-sm font-medium text-gray-50 lg:text-base">{t('loadingCalendar')}</p>
          </div>
        )}
        <div className={clsx({ 'pointer-events-none opacity-40': isLoadingAvailableDates })}>
          <Calendar
            isEventAll={isEventAll}
            isEventSome={isEventSome}
            isDateUnavailable={isDateUnavailable}
            minValue={now}
            value={preset}
            isInvalidErrorMessage={isInValidDate}
            onChange={(value) => {
              // noinspection JSIgnoredPromiseFromCall
              setCalenderSelectedDate(value.toDate());
              setCalendarSelectedTime(undefined);
            }}
          />
        </div>
      </div>
      <div className="flex pt-2.5 lg:pt-6">
        {isInEventRange === 'SOME' && <p className="w-full text-center text-sm font-bold text-red-566 lg:text-base">{t('partialEventsWarning')}</p>}
        {isInEventRange === 'NOT_IN_RANGE' && (
          <p className="w-full text-center text-sm font-bold text-red-566 lg:text-base">{t('noEventsApplyWarning')}</p>
        )}
      </div>
      {selectedProducts.some((product) => product.isEventActive) ? (
        <div className="flex flex-col gap-y-3 pb-2.5 pt-4 lg:pt-6">
          <div className="flex w-full items-center gap-x-2 bg-gray-10 p-4">
            <div className="size-3 bg-orange-550"></div>
            <p className="w-full break-words text-xs text-gray-50 lg:text-sm">{t('allEventsApply')}</p>
          </div>
          <div className="flex w-full items-center gap-x-2 bg-gray-10 p-4">
            <div className="size-3 bg-orange-100"></div>
            <p className="w-full break-words text-xs text-gray-50 lg:text-sm">{t('someEventsApply')}</p>
          </div>
        </div>
      ) : undefined}
    </div>
  );
}

type InEventRangeResult = 'ALL' | 'SOME' | 'NONE' | 'MISSING_DATE' | 'NOT_IN_RANGE';

function InEventRange(): InEventRangeResult {
  const calenderSelectedDate = useStore((state) => state.calenderSelectedDate);
  const selectedProducts = useStore((state) => state.selectedProducts);

  if (_.isNil(calenderSelectedDate)) {
    return 'MISSING_DATE';
  }

  const eventProducts = selectedProducts.filter((product) => product.isEventActive);

  if (eventProducts.length === 0) {
    return 'NONE';
  }

  const inRangeResults = eventProducts.map(
    (product) =>
      _.isNil(product.eventEndAt) || IsInRange(calenderSelectedDate, dayjs(product.eventStartAt).toDate(), dayjs(product.eventEndAt).toDate()),
  );

  if (inRangeResults.every(Boolean)) {
    return 'ALL';
  }

  if (inRangeResults.some(Boolean)) {
    return 'SOME';
  }

  return 'NOT_IN_RANGE';
}
