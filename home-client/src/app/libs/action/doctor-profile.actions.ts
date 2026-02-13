import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { getLocale } from 'next-intl/server';

export async function getDoctorProfiles(): Promise<DoctorProfileModel[]> {
  const locale = await getLocale();
  const url = new URL(`${API_BASE_URL}/v1/home/doctor-profile/list?locale=${locale}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get doctor profiles');
  }
  return await response.json();
}
