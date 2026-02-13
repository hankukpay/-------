export const API_BASE_URL = process.env.API_BASE_URL ?? '';
export const DR_PALETTE_HOSPITAL_ID = process.env.DR_PALETTE_HOSPITAL_ID ?? '';
export const DR_PALETTE_HOMEPAGE_SCHEDULE_ID = process.env.DR_PALETTE_HOMEPAGE_SCHEDULE_ID ?? '2488';
export const GOOGLE_ANALYTICS_ID = process.env.GOOGLE_ANALYTICS_ID ?? '';
export const GOOGLE_TAG_MANAGER_ID = process.env.GOOGLE_TAG_MANAGER_ID ?? '';
export const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION ?? '';
export const NAVER_SITE_VERIFICATION = process.env.NAVER_SITE_VERIFICATION ?? '';
export const META_FACEBOOK_PIXEL_ID = process.env.META_FACEBOOK_PIXEL_ID ?? '';
export const ACCESS_TOKEN_COOKIE_NAME = 'access_token';

export function IsSuccess(status: number) {
  return status >= 200 && status < 300;
}
