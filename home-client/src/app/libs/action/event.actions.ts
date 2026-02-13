'use server';
import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { notFound } from 'next/navigation';

export async function getOngoingEvents(): Promise<EventModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/events/ongoing`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get ongoing events)');
  }
  return await response.json();
}

export async function getEvent(id: number): Promise<EventModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/events/id/${id}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    notFound();
  }
  return await response.json();
}

export async function getEventByCode(code: string): Promise<EventModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/events/code/${code}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    notFound();
  }
  return await response.json();
}
