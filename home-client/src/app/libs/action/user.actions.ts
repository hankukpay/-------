'use server';

import { ACCESS_TOKEN_COOKIE_NAME, API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { cookies } from 'next/headers';
import { redirect } from '@/i18n/routing';
import { getLocale } from 'next-intl/server';

interface RequestUserSignInBody {
  countryCode: string;
  mobile: string;
  id: string;
  code: string;
}

export async function isPhoneVerified(): Promise<boolean> {
  const token = (await cookies()).get('access_token');
  return !!token;
}

export async function confirmPhoneVerification(): Promise<void> {
  const token = (await cookies()).get('access_token');
  if (!token) {
    const locale = await getLocale();
    redirect({ href: '/login', locale });
  }
  return;
}

export async function userSignIn(body: RequestUserSignInBody): Promise<boolean> {
  const url = new URL(`${API_BASE_URL}/v1/home/sign/in`);
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    return false;
  }

  const json = await response.json();
  const { tokenType, accessToken, accessTokenExpires } = json;
  if (!accessToken || !accessTokenExpires) {
    return false;
  }
  (await cookies()).set(ACCESS_TOKEN_COOKIE_NAME, accessToken, {
    expires: accessTokenExpires * 1000,
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
  });
  return true;
}

export async function userSignOut(): Promise<void> {
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME);
  const url = new URL(`${API_BASE_URL}/v1/home/sign/out`);
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: `${token?.name}=${token?.value};`,
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to sign out');
  }
  (await cookies()).delete(ACCESS_TOKEN_COOKIE_NAME);
  const locale = await getLocale();
  redirect({ href: '/', locale });
}
