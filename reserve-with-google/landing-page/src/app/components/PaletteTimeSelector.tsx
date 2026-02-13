'use client';

import {FieldError, Radio, RadioGroup} from 'react-aria-components';
import {tv} from 'tailwind-variants';
import {CalendarDate} from '@internationalized/date';
import React, {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {getScheduleTimeSlotsByPalette} from '@/lib/server/actions/get-schedule';
import {PaletteGoogleMerchant} from "@/lib/server/actions/type";

const cellStyles = tv({
  base: 'flex items-center justify-center cursor-pointer border-[#892BF4]/[0.2] border-1 w-full lg:w-[82px] h-[38px] font-medium text-sm transition',
  variants: {
    isHovered: {
      true: 'bg-[#892BF4]/[0.1]',
    },
    isSelected: {
      true: 'bg-[#892BF4] text-white',
    },
  },
});

export function PaletteTimeSelector({ merchant, scheduleId, selectedDate }: {
  merchant: PaletteGoogleMerchant,
  scheduleId?: number;
  selectedDate: CalendarDate | null
}) {
  const t = useTranslations('time_selector');
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDate) {
      setTimeSlots([]);
      return;
    }
    setIsLoading(true);
    const dateString = `${selectedDate.year}-${String(selectedDate.month).padStart(2, '0')}-${String(selectedDate.day).padStart(2, '0')}`;
    getScheduleTimeSlotsByPalette(merchant, dateString, scheduleId)
      .then((slots) => {
        setTimeSlots(slots.availableSlots);
      })
      .finally(() => setIsLoading(false));
    return () => {
      setSelectedTime(null);
    };
  }, [selectedDate, scheduleId, merchant]);

  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <RadioGroup
        name="time"
        value={selectedTime}
        onChange={setSelectedTime}
        isRequired
        aria-label="Time"
        className="flex lg:max-w-[740px] flex-col items-center gap-6"
      >
        <Radio value="" className="hidden" aria-label="hidden" />
        <div className="flex flex-wrap w-full justify-start items-center gap-2.5">
          <p className="text-xl font-bold">{t('time_selection')}</p>
          <FieldError className="text-[#FF2E2E] text-sm" />
        </div>
        <div className="w-full grid grid-cols-5 lg:grid-cols-8 gap-2 lg:gap-3">
          {isLoading
            ? <p className="col-span-full text-center text-gray-500">{t('loading')}</p>
            : timeSlots.length > 0
              ? timeSlots.map((time) => (
                <Radio key={time} value={time} className={(props) => cellStyles({ ...props })}>{time}</Radio>
              ))
              : <p className="col-span-full text-center text-gray-500">
                {selectedDate ? t('no_available_time') : t('select_date_first')}
              </p>
          }
        </div>
      </RadioGroup>
    </div>
  );
}
