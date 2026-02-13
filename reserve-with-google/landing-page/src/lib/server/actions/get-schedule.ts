'use server';

import {CalendarDate, now, parseDate, parseTime, Time, today} from '@internationalized/date';
import {PALETTE_API_ENDPOINT, WEBHOOK_SECRET} from "@/lib/constants";
import {PaletteGoogleMerchant} from "@/lib/server/actions/type";

export type ScheduleDaySlot = {
  date: string;
};

export type ScheduleTimeSlot = {
  date: string;
  availableSlots: string[];
};

function getMonthStartEnd(yearMonth: string) {
  const [y, m] = yearMonth.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) {
    throw new Error('Invalid yearMonth format. Expected yyyy-mm.');
  }
  const start = new CalendarDate(y, m, 1);
  const end = start.add({
    months: 1,
  }).subtract({ days: 1 });
  return { start: start.toString(), end: end.toString() };
}

export async function getScheduleDaySlotsByPalette(
    merchant: PaletteGoogleMerchant,
    yearMonth: string,
    scheduleId?: number,
): Promise<ScheduleDaySlot[]> {
    try {
        const effectiveScheduleId = scheduleId ?? merchant.scheduleId;
        if (!effectiveScheduleId) {
            console.warn(`No schedule Id available for merchant ${merchant.hospitalId}.`);
            return [];
        }


        const url = new URL(
            `/planner/v1/google/${merchant.hospitalId}/schedule/date/${effectiveScheduleId}`,
            PALETTE_API_ENDPOINT
        );
        url.searchParams.append('from', getMonthStartEnd(yearMonth).start);
        url.searchParams.append('to', getMonthStartEnd(yearMonth).end);

        const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${WEBHOOK_SECRET}`,
                },
            },
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch schedule day slots: ${response.status}`);
        }

        const data = await response.json() as { date: string; enabled: boolean }[];

        return data
            .filter((item) => item.enabled)
            .map((item) => ({ date: item.date }));
    } catch (error) {
        console.error('Failed to get schedule day slots:', error);
        throw new Error('Failed to fetch schedule day slots');
    }
}

export async function getScheduleTimeSlotsByPalette(
    merchant: PaletteGoogleMerchant,
    date: string,
    scheduleId?: number,
): Promise<ScheduleTimeSlot> {
    try {
        const effectiveScheduleId = scheduleId ?? merchant.scheduleId;
        if (!effectiveScheduleId) {
            console.warn(`No schedule Id available for merchant ${merchant.hospitalId}.`);
            return { date, availableSlots: [] };
        }

        const url = new URL(
            `/planner/v1/google/${merchant.hospitalId}/schedule/dateTime/${effectiveScheduleId}`,
            PALETTE_API_ENDPOINT
        );
        url.searchParams.append('date', date);

        const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${WEBHOOK_SECRET}`,
                },
            },
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch schedule time slots: ${response.status}`);
        }

        const data = await response.json() as { dateTime: string; enabled: boolean; }[];

        const nowInSeoul = now('Asia/Seoul');
        const todayInSeoul = today('Asia/Seoul');
        const selectedDate = parseDate(date);
        if (selectedDate.compare(todayInSeoul) < 0) {
            return { date: date, availableSlots: [] };
        }

        const slots = data
            .filter((item) => item.enabled)
            .map((item) => item.dateTime.split('T')[1]);
        if (selectedDate.compare(nowInSeoul) > 0) {
            return { date: date, availableSlots: slots };
        }

        const currentTime = new Time(nowInSeoul.hour, nowInSeoul.minute, nowInSeoul.second);
        const filteredSlots = slots
            .filter((time) => {
                const slotTime = parseTime(time);
                return currentTime.compare(slotTime) < 0;
            });
        return { date: date, availableSlots: filteredSlots };
    } catch (error) {
        console.error('Failed to get schedule time slots:', error);
        throw new Error('Failed to fetch schedule time slots');
    }
}
