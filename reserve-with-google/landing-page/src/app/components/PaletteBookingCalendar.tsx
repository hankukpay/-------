'use client';

import {
    Button,
    Calendar,
    CalendarCell,
    CalendarGrid,
    CalendarGridBody,
    CalendarGridHeader,
    CalendarHeaderCell,
    CalendarStateContext,
    FieldError,
    Heading,
    I18nProvider,
    Input,
    TextField,
} from 'react-aria-components';
import {tv} from 'tailwind-variants';
import IcBack from '@/assets/icons/ic-back.svg';
import IcNext from '@/assets/icons/ic-next.svg';
import React, {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {CalendarDate, isWeekend, today} from '@internationalized/date';
import {getScheduleDaySlotsByPalette} from '@/lib/server/actions/get-schedule';
import {PaletteGoogleMerchant} from "@/lib/server/actions/type";

const cellStyles = tv({
  base: 'h-[50px] lg:h-[66px] lg:w-[106px] flex items-center justify-center cursor-pointer transition',
  variants: {
    isWeekend: {
      true: 'text-[#FF2E2E]',
    },
    isDisabled: {
      true: 'text-[#B2B2B2]',
    },
    isUnavailable: {
      true: 'text-[#B2B2B2]',
    },
    isOutsideMonth: {
      true: 'opacity-0 pointer-events-none',
    },
    isHovered: {
      true: 'before:block before:absolute before:size-[50px] lg:before:size-[66px] before:bg-[#892BF4]/[0.1]',
    },
    isSelected: {
      true: 'text-white relative before:block before:absolute before:size-[50px] lg:before:size-[66px] before:bg-[#892BF4]',
    },
  },
});

function VisibleRangeObserver({ setCurrentYearMonth, onVisibleRangeChange }: {
  setCurrentYearMonth: (yearMonth: string) => void;
  onVisibleRangeChange: () => void;
}) {
  const state = React.useContext(CalendarStateContext);
  const visibleMonth = state?.visibleRange.start;
  const previousMonthRef = useRef<string | null>(null);

  useEffect(() => {
    if (visibleMonth) {
      const newYearMonth = `${visibleMonth.year}-${String(visibleMonth.month).padStart(2, '0')}`;
      if (previousMonthRef.current !== newYearMonth) {
        setCurrentYearMonth(newYearMonth);
        if (previousMonthRef.current) {
          onVisibleRangeChange();
        }
        previousMonthRef.current = newYearMonth;
      }
    }
  }, [visibleMonth, setCurrentYearMonth, onVisibleRangeChange]);

  return null;
}

export function PaletteBookingCalendar({
                                  merchant,
                                  scheduleId,
                                  value,
                                  onChange,
                                  onVisibleRangeChange,
                                  isScheduleSelectionRequired,
                                }: {
  merchant: PaletteGoogleMerchant,
  scheduleId?: number,
  value: CalendarDate | null,
  onChange: (date: CalendarDate) => void,
  onVisibleRangeChange: () => void,
  isScheduleSelectionRequired: boolean
}) {
  const locale = useLocale();
  const t = useTranslations('booking_calendar');
  const now = today('Asia/Seoul');
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [currentYearMonth, setCurrentYearMonth] = useState<string>(
    `${now.year}-${String(now.month).padStart(2, '0')}`,
  );
  const dateString = value ? value.toString() : '';
  const fetchedMonthsRef = useRef<Set<string>>(new Set());

  // Reset cached months and dates when merchant or schedule changes
  useEffect(() => {
    fetchedMonthsRef.current.clear();
    setAvailableDates(new Set());
  }, [scheduleId]);

  useEffect(() => {
    if (!scheduleId && isScheduleSelectionRequired) {
      setAvailableDates(new Set());
      return;
    }

    const [year, month] = currentYearMonth.split('-').map(Number);
    const current = new CalendarDate(year, month, 1);
    const prev = current.subtract({ months: 1 });
    const next = current.add({ months: 1 });

    const surroundingMonths = [prev, current, next].map(
      (date) => `${date.year}-${String(date.month).padStart(2, '0')}`,
    );

    const monthsToFetch = surroundingMonths.filter((ym) => !fetchedMonthsRef.current.has(ym));
    if (monthsToFetch.length === 0) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    Promise.all(
      monthsToFetch.map((yearMonth) => getScheduleDaySlotsByPalette(merchant, yearMonth, scheduleId)),
    ).then((slotArrays) => {
      if (cancelled) return;
      setAvailableDates((prevDates) => {
        const nextDates = new Set(prevDates);
        slotArrays.flat().forEach((slot) => nextDates.add(slot.date));
        return nextDates;
      });
      monthsToFetch.forEach((ym) => fetchedMonthsRef.current.add(ym));
    }).catch((error) => {
      if (cancelled) return;
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      console.error(error);
    }).finally(() => {
      if (cancelled) return;
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
      setIsLoading(false);
    };
  }, [merchant, currentYearMonth, scheduleId, isScheduleSelectionRequired]);

  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <I18nProvider locale={locale}>
        <Calendar
          value={value}
          onChange={onChange}
          minValue={now}
          maxValue={now.add({ months: 6 })}
          isDateUnavailable={(date) => {
            if (date.compare(now) < 0) {
              return true;
            }
            const dateString = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
            return !availableDates.has(dateString);
          }}
        >
          <VisibleRangeObserver setCurrentYearMonth={setCurrentYearMonth} onVisibleRangeChange={onVisibleRangeChange} />
          <div className="flex lg:max-w-[740px] flex-col items-center gap-6">
            <TextField name="date" key={dateString} aria-label="Selected date" defaultValue={dateString} isRequired
                       className="w-full">
              <Input className="hidden" />
              <div className="flex items-center gap-2.5">
                <p className="text-xl font-bold">{t('date_selection')}</p>
                <FieldError className="text-[#FF2E2E] text-sm">{t('date_selection_error')}</FieldError>
              </div>
            </TextField>
            {isLoading ? (
              <div className="flex items-center justify-center w-full">
                <p className="text-gray-500">불러오는 중...</p>
              </div>
            ) : !scheduleId && isScheduleSelectionRequired ? (
              <div className="flex items-center justify-center w-full">
                <p className="text-gray-500">상품을 선택해주세요</p>
              </div>
            ) : (
              <>
                <CalendarHeader />
                <CalendarGrid className="w-full border-separate border-spacing-y-1.5">
                  <CalendarGridHeader>
                    {(day) => (
                      <CalendarHeaderCell
                        className="h-[50px] lg:h-[66px] lg:w-[106px] text-[#666666] text-[16px]/[24px] lg:text-[20px]/[26px] font-medium">
                        {day}
                      </CalendarHeaderCell>
                    )}
                  </CalendarGridHeader>
                  <CalendarGridBody>
                    {(date) => (
                      <CalendarCell date={date} className={(props) => cellStyles({
                        ...props,
                        isWeekend: isWeekend(date, 'ko-kr'),
                      })}>
                        <div className="z-1 text-[16px]/[24px] lg:text-[20px]/[26px]">{date.day}</div>
                      </CalendarCell>
                    )}
                  </CalendarGridBody>
                </CalendarGrid>
              </>
            )}
          </div>
        </Calendar>
      </I18nProvider>
    </div>
  );
}

function CalendarHeader() {
  const state = React.useContext(CalendarStateContext);
  const start = state?.visibleRange.start;
  return (
    <div className="flex items-center justify-center gap-3">
      <Button slot="previous" className={'cursor-pointer'}>
        <IcBack />
      </Button>
      <Heading className="text-center text-[24px]/[30px] font-bold">
        {`${start?.year}. ${start?.month.toString().padStart(2, '0')}`}
      </Heading>
      <Button slot="next" className={'cursor-pointer'}>
        <IcNext />
      </Button>
    </div>);
}
