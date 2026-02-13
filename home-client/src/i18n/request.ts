import { getRequestConfig } from 'next-intl/server';
import { routing } from '@/i18n/routing';

const DEFAULT_LOCALE = 'en';

export default getRequestConfig(async ({ requestLocale }) => {
  const resolvedLocale = (await requestLocale) ?? DEFAULT_LOCALE;
  const locale = routing.locales.includes(resolvedLocale as (typeof routing.locales)[number])
    ? resolvedLocale
    : DEFAULT_LOCALE;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
