'use client';
import React, { useEffect } from 'react';
import {
  Button,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell,
  CalendarProps as AriaCalendarProps,
  CalendarStateContext,
  DateValue,
  Heading,
} from 'react-aria-components';
import { tv } from 'tailwind-variants';
import IconNext from '@/assets/icons/ic-next.svg';
import IconBack from '@/assets/icons/ic-back.svg';
import { isSameDay, isWeekend } from '@internationalized/date';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import { getSchedule } from '@/app/libs/action/schedule.actions';

const cellStyles = tv({
  // base: 'w-[49.29px] h-[50px] lg:w-[105.71px] lg:h-[66px] text-base lg:text-xl cursor-default flex items-center justify-center rounded-none outline-none outline-offset-0',
  base: 'flex h-[50px] w-[49.29px] cursor-pointer items-center justify-center rounded-none text-base outline-none outline-offset-0 lg:h-[67px] lg:w-[106.71px] lg:text-xl',
  variants: {
    isSelected: {
      false:
        'relative text-gray-60 hover:after:absolute hover:after:z-[-1] hover:after:block hover:after:h-[50px] hover:after:w-[49px] hover:after:bg-gray-100 hover:unavailable:after:hidden lg:hover:after:size-[66px]',
      true: 'relative text-white before:absolute before:block before:h-[50px] before:w-[49px] before:bg-black lg:before:size-[66px]',
    },
    isWeekend: {
      true: 'text-red-500',
    },
    isDisabled: {
      true: 'cursor-default text-gray-30',
    },
    isUnavailable: {
      true: 'cursor-default select-none text-gray-30',
    },
    isEventSome: {
      true: 'bg-[#FF5C001A]',
    },
    isEventAll: {
      true: 'bg-[#FF5C0033]',
    },
  },
});

interface CalendarProps<T extends DateValue> extends Omit<AriaCalendarProps<T>, 'visibleDuration'> {
  isEventAll: (date: Date) => boolean;
  isEventSome: (date: Date) => boolean;
  isDateUnavailable: (date: DateValue) => boolean;
  isInvalidErrorMessage?: boolean;
}

export function Calendar<T extends DateValue>({ isEventSome, isEventAll, isDateUnavailable, isInvalidErrorMessage, ...props }: CalendarProps<T>) {
  const t = useTranslations('Calendar');
  return (
    <AriaCalendar {...props} className="w-fit" isDateUnavailable={isDateUnavailable}>
      <div className="flex w-[345px] flex-col items-center space-y-4 lg:w-[740px] lg:space-y-6">
        <div className="flex w-full items-center gap-x-2 self-start lg:gap-x-2.5">
          <p className="text-base font-bold text-black lg:text-xl">{t('calendarTitle')}</p>
          {isInvalidErrorMessage && <p className="text-sm text-red-566">{t('calendarPrompt')}</p>}
        </div>
        <CalendarHeader />
        <CalendarGrid className="border-separate border-spacing-0">
          <CalendarGridHeader />
          <CalendarGridBody>
            {(date) => (
              <CalendarCell
                date={date}
                className={(props) =>
                  cellStyles({
                    ...props,
                    isWeekend: isWeekend(date, 'ko-kr'),
                    isEventAll: isEventAll(date.toDate('Asia/Seoul')),
                    isEventSome: isEventSome(date.toDate('Asia/Seoul')),
                  })
                }
              >
                <div className="z-0">{date.day}</div>
              </CalendarCell>
            )}
          </CalendarGridBody>
        </CalendarGrid>
        {/*{errorMessage && <Text slot="errorMessage" className="text-sm text-red-600">{errorMessage}</Text>}*/}
      </div>
    </AriaCalendar>
  );
}

function CalendarHeader() {
  const state = React.useContext(CalendarStateContext);
  if (!state) {
    throw new Error('CalendarHeader must be used within a Calendar');
  }
  const start = state.visibleRange.start;
  const selectedDate = state.value;
  const setValue = state.setValue;
  const { setAvailableDateList, isDateUnavailable, setSchedule, selectedAppointment, setIsLoadingAvailableDates, setIsLoadingAvailableTimes, setCalendarSelectedTime, setCalenderSelectedDate } = useStore();
  const scheduleId = selectedAppointment?.scheduleId;

  useEffect(() => {
    let isActive = true;

    const fetchSchedule = async () => {
      setIsLoadingAvailableDates(true);
      setIsLoadingAvailableTimes(true);
      setCalenderSelectedDate(undefined)
      setCalendarSelectedTime(undefined)
      try {
        const schedule = await getSchedule(scheduleId);
        if (!isActive) {
          return;
        }
        setSchedule(schedule);
        await setAvailableDateList(schedule, start.toDate('Asia/Seoul'));
      } catch (error) {
        if (!isActive) {
          return;
        }
        setIsLoadingAvailableDates(false);
      }
    };

    fetchSchedule();

    return () => {
      isActive = false;
    };
  }, [scheduleId, setAvailableDateList, setSchedule, setIsLoadingAvailableDates, start, setIsLoadingAvailableTimes, setCalenderSelectedDate, setCalendarSelectedTime]);

  useEffect(() => {
    const shouldResetSelection =
      !selectedDate || (isDateUnavailable(selectedDate) && !isSameDay(selectedDate, start));

    if (shouldResetSelection && !isDateUnavailable(start)) {
      setValue(start);
    }
  }, [isDateUnavailable, selectedDate, setValue, start]);

  return (
    <header className="flex w-[159px] items-center justify-between lg:w-[176px]">
      <Button slot="previous" className="cursor-pointer">
        <IconBack />
      </Button>
      <Heading className="text-center text-[20px]/[24px] font-bold text-black lg:text-2xl">
        {`${start.year}. ${start.month.toString().padStart(2, '0')}`}
      </Heading>
      <Button slot="next" className="cursor-pointer">
        <IconNext />
      </Button>
    </header>
  );
}

function CalendarGridHeader() {
  return (
    <AriaCalendarGridHeader>
      {(day) => (
        <CalendarHeaderCell className="h-[50px] w-full p-0 text-base font-medium text-gray-50 lg:h-[66px] lg:w-[105.71px] lg:text-xl">
          {day}
        </CalendarHeaderCell>
      )}
    </AriaCalendarGridHeader>
  );
}
