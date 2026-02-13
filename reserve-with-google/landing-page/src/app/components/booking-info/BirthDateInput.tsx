'use client';

import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Dialog,
  DateInput,
  DatePicker,
  FieldError,
  Group,
  I18nProvider,
  Input,
  TextField,
  DateSegment,
  Popover,
  CalendarStateContext,
} from 'react-aria-components';
import { FormLabel } from '@/app/components/forms/FormLabel';
import IcDown from '@/assets/icons/ic-down.svg';
import IcBack from '@/assets/icons/ic-back.svg';
import IcNext from '@/assets/icons/ic-next.svg';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarDate, today } from '@internationalized/date';
import { ChangeEvent, useMemo, useState, useCallback, useContext } from 'react';

export function BirthDateInput({ onFieldError }: { onFieldError: (fieldName: string, error: string) => void }) {
  const locale = useLocale();
  const t = useTranslations('input_booking_info');
  const [value, setValue] = useState<CalendarDate | null>(null);
  const maxDate = useMemo(() => today('Asia/Seoul'), []);
  const minDate = useMemo(() => new CalendarDate(1950, 1, 1), []);
  const yearOptions = useMemo(
    () => Array.from({ length: maxDate.year - minDate.year + 1 }, (_, index) => maxDate.year - index),
    [maxDate.year, minDate.year],
  );
  const monthOptions = useMemo(() => Array.from({ length: 12 }, (_, index) => index + 1), []);

  const hiddenValue = useMemo(() => {
    if (!value) return '';
    const yyyy = String(value.year);
    const mm = String(value.month).padStart(2, '0');
    const dd = String(value.day).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  }, [value]);

  return (
    <I18nProvider locale={locale}>
      <DatePicker
        value={value}
        onChange={(v) => {
          // v is a DateValue; for this app we use CalendarDate
          setValue(v as CalendarDate | null);
          onFieldError('birthDate', '');
        }}
        // Do not allow future dates for birth date
        maxValue={maxDate}
        minValue={minDate}
        className="w-full group"
      >
        {/* Visible label for birth date */}
        <FormLabel isRequired>{t('birth_date_label')}</FormLabel>
        {/* Visible date input + trigger */}
        <Group className="relative">
          <DateInput
            className="h-12 w-full border-1 border-[#CCCCCC] pl-4 pr-12 py-3 data-[focused]:outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-[#892BF4]"
          >
            {(segment) => <DateSegment segment={segment} className="px-0.5" />}
          </DateInput>
          <Button
            slot="trigger"
            aria-label="Open calendar"
            className="absolute inset-y-0 right-0 w-12 flex items-center justify-center text-[#666666] cursor-pointer"
          >
            <IcDown className="transition-transform duration-200 group-data-open:rotate-180" />
          </Button>
        </Group>

        {/* Hidden field + error area (kept below for consistent spacing with other fields) */}
        <TextField
          name="birthDate"
          key={hiddenValue}
          aria-label="Birth date"
          defaultValue={hiddenValue}
          isRequired
          className="w-full"
        >
          <Input className="hidden" minLength={8} maxLength={8} />
          <div className="h-6">
            <FieldError className="text-[#FF2E2E] text-sm align-top" />
          </div>
        </TextField>

        <Popover placement="bottom end" shouldFlip={false} className="mt-2 w-[var(--trigger-width)] md:w-auto">
          <Dialog className="inline-block bg-white rounded-md border-1 border-[#E5E5EA] p-3 shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
            <Calendar>
              <BirthDateCalendarHeader
                maxDate={maxDate}
                minDate={minDate}
                monthOptions={monthOptions}
                yearOptions={yearOptions}
                monthLabel={t('birth_date_month_label')}
                yearLabel={t('birth_date_year_label')}
              />
              <CalendarGrid className="border-separate border-spacing-y-1">
                <CalendarGridHeader>
                  {(day) => (
                    <CalendarHeaderCell className="h-8 w-8 text-[#666666] text-xs font-medium">
                      {day}
                    </CalendarHeaderCell>
                  )}
                </CalendarGridHeader>
                <CalendarGridBody>
                  {(date) => (
                    <CalendarCell
                      date={date}
                      className="h-9 w-9 grid place-items-center rounded-md text-sm cursor-pointer
                                 data-[selected]:bg-[#892BF4] data-[selected]:text-white
                                 data-[hovered]:bg-[#892BF4]/10
                                 data-[disabled]:text-[#CCCCCC] data-[disabled]:cursor-not-allowed
                                 data-[outside-month]:opacity-30"
                    />
                  )}
                </CalendarGridBody>
              </CalendarGrid>
            </Calendar>
          </Dialog>
        </Popover>
      </DatePicker>
    </I18nProvider>
  );
}

function BirthDateCalendarHeader({
  minDate,
  maxDate,
  monthOptions,
  yearOptions,
  monthLabel,
  yearLabel,
}: {
  minDate: CalendarDate;
  maxDate: CalendarDate;
  monthOptions: number[];
  yearOptions: number[];
  monthLabel: string;
  yearLabel: string;
}) {
  const state = useContext(CalendarStateContext);
  const focusedDate = state?.visibleRange.start ?? state?.focusedDate ?? state?.value ?? maxDate;
  const selectedYear = focusedDate?.year ?? maxDate.year;
  const selectedMonth = focusedDate?.month ?? maxDate.month;
  const maxSelectableMonth = selectedYear === maxDate.year ? maxDate.month : 12;

  const clampDateToBounds = useCallback(
    (date: CalendarDate) => {
      if (date.compare(minDate) < 0) return minDate;
      if (date.compare(maxDate) > 0) return maxDate;
      return date;
    },
    [minDate, maxDate],
  );

  const updateFocusedDate = useCallback(
    (updater: (current: CalendarDate) => CalendarDate) => {
      if (!state || !focusedDate) return;
      state.setFocusedDate(updater(focusedDate));
    },
    [state, focusedDate],
  );

  const handleYearChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const year = Number(event.target.value);
      updateFocusedDate((current) => {
        let nextDate = current.set({ year });
        const daysInMonth = nextDate.calendar.getDaysInMonth(nextDate);
        if (nextDate.day > daysInMonth) {
          nextDate = nextDate.set({ day: daysInMonth });
        }
        return clampDateToBounds(nextDate);
      });
    },
    [updateFocusedDate, clampDateToBounds],
  );

  const handleMonthChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const month = Number(event.target.value);
      updateFocusedDate((current) => {
        let nextDate = current.set({ month });
        const daysInMonth = nextDate.calendar.getDaysInMonth(nextDate);
        if (nextDate.day > daysInMonth) {
          nextDate = nextDate.set({ day: daysInMonth });
        }
        return clampDateToBounds(nextDate);
      });
    },
    [updateFocusedDate, clampDateToBounds],
  );

  return (
    <div className="flex items-center justify-between mb-3 gap-2">
      <Button
        slot="previous"
        aria-label="Previous month"
        className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-md hover:bg-black/5 active:bg-black/10 focus-visible:ring-2 focus-visible:ring-[#892BF4]"
      >
        <IcBack />
      </Button>
      <div className="flex items-center gap-2">
        <label htmlFor="birth-date-year" className="sr-only">
          {yearLabel}
        </label>
        <select
          id="birth-date-year"
          className="h-8 border-1 border-[#E5E5EA] rounded-md px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#892BF4]"
          value={selectedYear}
          onChange={handleYearChange}
        >
          {yearOptions.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <label htmlFor="birth-date-month" className="sr-only">
          {monthLabel}
        </label>
        <select
          id="birth-date-month"
          className="h-8 border-1 border-[#E5E5EA] rounded-md px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#892BF4]"
          value={Math.min(selectedMonth, maxSelectableMonth)}
          onChange={handleMonthChange}
        >
          {monthOptions.map((month) => (
            <option key={month} value={month} disabled={selectedYear === maxDate.year && month > maxDate.month}>
              {String(month).padStart(2, '0')}
            </option>
          ))}
        </select>
      </div>
      <Button
        slot="next"
        aria-label="Next month"
        className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-md hover:bg-black/5 active:bg-black/10 focus-visible:ring-2 focus-visible:ring-[#892BF4]"
      >
        <IcNext />
      </Button>
    </div>
  );
}
