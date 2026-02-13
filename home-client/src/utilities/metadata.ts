import { routing } from '@/i18n/routing';
import { getServerSideURL } from '@/utilities/getURL';

export function buildCanonicalURL(path: string) {
  return new URL(path, getServerSideURL()).toString();
}

export function buildLanguageAlternates(pathBuilder: (locale: string) => string) {
  const base = getServerSideURL();
  const languages = routing.locales.reduce<Record<string, string>>((acc, locale) => {
    acc[locale] = new URL(pathBuilder(locale), base).toString();
    return acc;
  }, {});
  const defaultLocaleLink =
    languages[routing.defaultLocale] ?? languages.en ?? Object.values(languages)[0];
  if (defaultLocaleLink) {
    languages['x-default'] = defaultLocaleLink;
  }
  return languages;
}
