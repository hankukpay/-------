'use client';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import * as _ from 'lodash';

dayjs.extend(utc);
dayjs.extend(timezone);

export function AppointmentsSelectTimeBlock() {
  const t = useTranslations('AppointmentFormBlock');
  const {
    calenderSelectedDate,
    availableTimeList,
    calendarSelectedTime,
    setCalendarSelectedTime,
    isInValidTime,
    setAvailableTimeList,
    schedule,
    isLoadingAvailableTimes,
  } = useStore();
  useEffect(() => {
    const f = async () => {
      await setAvailableTimeList(schedule, calenderSelectedDate);
    };
    f();
  }, [calenderSelectedDate, schedule, setAvailableTimeList]);

  const selectedDateTime = (time: string) => {
    const selectedDate = calenderSelectedDate ? dayjs(calenderSelectedDate).tz('Asia/Seoul').format('YYYY-MM-DD') : undefined;
    if (_.isNil(selectedDate)) {
      return false;
    }
    if (_.isNil(calendarSelectedTime)) {
      return false;
    }
    const selectedDateTime = dayjs.tz(`${selectedDate} ${calendarSelectedTime}`, 'YYYY-MM-DD HH:mm', 'Asia/Seoul');
    const slotDateTime = dayjs.tz(time, 'YYYY-MM-DD HH:mm', 'Asia/Seoul');
    return slotDateTime.isSame(selectedDateTime);
  };

  return (
    <div className="relative mx-auto h-full w-[345px] bg-white py-6 lg:w-[800px] lg:px-[30px] lg:py-[40px]">
      <div className="flex w-full items-center gap-x-2 lg:gap-x-2.5">
        <p className="text-sm font-bold text-black lg:text-xl">{t('timeSelection')}</p>
        {isInValidTime && <p className="text-sm text-red-566">{t('timeSelectionRequired')}</p>}
      </div>
      <div className="pt-6">
        {isLoadingAvailableTimes ? (
          <div className="flex min-h-[120px] animate-pulse items-center justify-center rounded-md bg-gray-10 p-6 text-sm text-gray-50 lg:text-base">
            {t('loadingTimeSlots')}
          </div>
        ) : availableTimeList.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-md bg-gray-10 p-6 text-sm text-gray-50 lg:text-base">
            {t('timeSlotsUnavailable')}
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2 lg:grid-cols-8 lg:gap-3">
            {availableTimeList.map((time, index) => {
              const timeInKst = dayjs.tz(time, 'YYYY-MM-DD HH:mm', 'Asia/Seoul');
              return (
                <TextButton
                  key={index}
                  color={selectedDateTime(time) ? 'black' : 'white'}
                  onClick={() => setCalendarSelectedTime(timeInKst.format('HH:mm'))}
                  className="border border-gray-20"
                >
                  {timeInKst.format('HH:mm')}
                </TextButton>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
