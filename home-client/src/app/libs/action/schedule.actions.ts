'use server';
import { API_BASE_URL, DR_PALETTE_HOMEPAGE_SCHEDULE_ID, DR_PALETTE_HOSPITAL_ID, IsSuccess } from '@/app/libs/constants';

async function getSchedules(id: string): Promise<ScheduleModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/schedules`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get schedules');
  }
  return await response.json();
}

export async function getSchedule(id?: string): Promise<ScheduleModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/schedules/schedule-id/${id ?? DR_PALETTE_HOMEPAGE_SCHEDULE_ID}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get schedules');
  }
  return await response.json();
}

export async function getScheduleDaySlotsByYearMonth(
  scheduleId: string,
  yearMonth: string, // yyyy-MM format
): Promise<ScheduleLocalDateModel[]> {
  const url = new URL(
    `${API_BASE_URL}/v1/home/schedules/schedule-id/${scheduleId}/year-month/${yearMonth}/day-slots?hospitalId=${DR_PALETTE_HOSPITAL_ID}`,
  );
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get schedules');
  }
  return await response.json();
}

export async function getScheduleTimeSlotsByDate(
  scheduleId: string,
  date: string, // yyyy-MM-dd format
): Promise<ScheduleLocalDateTimeModel[]> {
  const url = new URL(
    `${API_BASE_URL}/v1/home/schedules/schedule-id/${scheduleId}/day-slots/date/${date}/time-slots?hospitalId=${DR_PALETTE_HOSPITAL_ID}`,
  );
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get schedules');
  }
  return await response.json();
}
