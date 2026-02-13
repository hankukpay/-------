'use server';
import crypto from 'node:crypto';
import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { headers } from 'next/headers';
import { getSmsVerificationIpBlockMatch } from '@/app/libs/security/sms-verification-ip-blocklist';

interface RequestVerificationBody {
  countryCode: string;
  mobile: string;
}

interface RequestVerificationResponse {
  id: string;
}

export async function requestVerification(body: RequestVerificationBody): Promise<RequestVerificationResponse> {
  const requestHeaders = await headers();
  const blockMatch = getSmsVerificationIpBlockMatch(requestHeaders);
  if (blockMatch) {
    console.warn('[sms-verification] blocked send-code request', {
      ip: blockMatch.ip,
      cidr: blockMatch.cidr,
    });
    return { id: crypto.randomUUID() };
  }
  const url = new URL(`${API_BASE_URL}/v1/sms-verification/send-code`);
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed sms verification send code');
  }
  return await response.json();
}

interface verifyCodeBody {
  code: string;
}

interface verifyCodeResponse {
  isValid: boolean;
}

export async function requestVerifyCode(id: string, body: verifyCodeBody): Promise<verifyCodeResponse> {
  const requestHeaders = await headers();
  const blockMatch = getSmsVerificationIpBlockMatch(requestHeaders);
  if (blockMatch) {
    console.warn('[sms-verification] blocked verify-code request', {
      ip: blockMatch.ip,
      cidr: blockMatch.cidr,
    });
    return { isValid: false };
  }
  const url = new URL(`${API_BASE_URL}/v1/sms-verification/id/${id}/`);
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    return { isValid: false };
  }
  return await response.json();
}
