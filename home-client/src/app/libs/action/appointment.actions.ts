'use server';
import { ACCESS_TOKEN_COOKIE_NAME, API_BASE_URL, DR_PALETTE_HOSPITAL_ID, IsSuccess } from '@/app/libs/constants';
import { cookies } from 'next/headers';
import { redirect } from '@/i18n/routing';
import { getLocale } from 'next-intl/server';

type AppointmentReqModel = {
  languageType: string;
  hospitalId: string;
  scheduleId: string;
  scheduleTagId?: string;
  scheduleTagSubTypes: string[];
  scheduleName: string;
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  birthDate: string;
  date: string;
  time: string;
  productIds: number[];
  requestDetails?: string;
  referralCode?: string;
  sourceURL?: string;
  userAgent?: string;
  referer?: string;
  ip?: string;
  host?: string; // todo not nullable
};

type AppointmentResModel = {
  appointmentId: string;
};

export async function makeAppointment(req: AppointmentReqModel): Promise<AppointmentResModel> {
  try {
    const url = new URL(`${API_BASE_URL}/v1/home/appointments`);
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req),
      cache: 'no-store',
    });
    if (!IsSuccess(response.status)) {
      const errorText = await response.text();
      throw new Error(errorText);
    }
    return await response.json();
  } catch (e) {
    console.log(`Failed to make appointment! ${e}`);
    throw new Error('Failed to make appointment!');
  }
}

type UpdateAppointmentReqModel = {
  languageType: string;
  scheduleId: string;
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  date: string;
  time: string;
  productIds: number[];
  requestDetails?: string;
  referralCode?: string;
  sourceURL?: string;
  userAgent?: string;
  referer?: string;
  ip?: string;
  host?: string; // todo not nullable
};

export async function updateAppointment(appointmentId: string, req: UpdateAppointmentReqModel): Promise<void> {
  try {
    const url = new URL(`${API_BASE_URL}/v1/home/appointments/appointment-id/${appointmentId}?hospitalId=${DR_PALETTE_HOSPITAL_ID}`);
    const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME);
    const response = await fetch(url.toString(), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${token?.name}=${token?.value};`,
      },
      body: JSON.stringify(req),
      cache: 'no-store',
    });
    if (!IsSuccess(response.status)) {
      const errorText = await response.text();
      throw new Error(errorText);
    }
  } catch (e) {
    console.log(`Failed to update appointment! ${e}`);
    throw new Error('Failed to update appointment!');
  }
}

export async function getUpcomingAppointments(): Promise<AppointmentModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/appointments/upcoming?hospitalId=${DR_PALETTE_HOSPITAL_ID}`);
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Cookie: `${token?.name}=${token?.value};`,
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    (await cookies()).delete(ACCESS_TOKEN_COOKIE_NAME);
    const locale = await getLocale();
    redirect({ href: '/login', locale });
  }
  return await response.json();
}

export async function cancelAppointment(appointmentId: string): Promise<void> {
  const url = new URL(`${API_BASE_URL}/v1/home/appointments/appointment-id/${appointmentId}/cancel?hospitalId=${DR_PALETTE_HOSPITAL_ID}`);
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME);
  const response = await fetch(url.toString(), {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: `${token?.name}=${token?.value};`,
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to cancel appointment!');
  }
  return;
}

export async function getAppointment(appointmentId: string): Promise<AppointmentModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/appointments/appointment-id/${appointmentId}?hospitalId=${DR_PALETTE_HOSPITAL_ID}`);
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Cookie: `${token?.name}=${token?.value};`,
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get appointment!');
  }
  return await response.json();
}
