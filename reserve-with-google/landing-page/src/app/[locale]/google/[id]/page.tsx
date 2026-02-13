import {notFound} from 'next/navigation';
import {getMerchantFromPalette} from '@/lib/server/actions/get-merchant';
import {getServiceFeedsFromPalette} from '@/lib/server/actions/get-services';
import {PaletteGoogleBookingSection} from "@/app/[locale]/google/[id]/PaletteGoogleBookingSection";
import {PaletteHospitalInfo} from "@/app/components/PaletteHospitalInfo";
import {getPaletteText, Locale, isLocale} from "@/lib/server/actions/type";
import {getTranslations} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import type {Metadata} from 'next';

export default async function Page({ params }: { params: Promise<{ id: string, locale: string }> }) {
  const { id, locale } = await params;
  const paletteHospitalId = parseInt(id, 10);
  if (isNaN(paletteHospitalId) || !isLocale(locale)) {
    notFound();
  }

  const merchant = await getMerchantFromPalette(paletteHospitalId);
  if (!merchant) {
    notFound();
  }

  const services = await getServiceFeedsFromPalette(paletteHospitalId);

  return (
    <main className="flex flex-col">
      <header>
        <PaletteHospitalInfo merchant={merchant} locale={locale} />
      </header>
      <section aria-label="Booking form">
        <PaletteGoogleBookingSection
          merchant={merchant}
          locale={locale}
          serviceFeeds={services}
        />
      </section>
    </main>
  );
}

export async function generateMetadata({params}: { params: Promise<{ id: string, locale: Locale }> }): Promise<Metadata> {
  const {id, locale} = await params;
  const paletteHospitalId = parseInt(id, 10);
  if (isNaN(paletteHospitalId) || !isLocale(locale)) {
    return {};
  }

  const merchant = await getMerchantFromPalette(paletteHospitalId);
  if (!merchant) {
    return {};
  }

  const t = await getTranslations({locale, namespace: 'home'});
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? '').replace(/\/$/, '');
  const path = `/${locale}/google/${merchant.hospitalId}`;
  const fullUrl = baseUrl ? `${baseUrl}${path}` : path;
  const languageAlternates = routing.locales.reduce<Record<string, string>>((acc, lang) => {
    const href = baseUrl ? `${baseUrl}/${lang}/google/${merchant.hospitalId}` : `/${lang}/google/${merchant.hospitalId}`;
    acc[lang] = href;
    return acc;
  }, {});
  languageAlternates['x-default'] = baseUrl ? `${baseUrl}/${routing.defaultLocale}/google/${merchant.hospitalId}` : `/${routing.defaultLocale}/google/${merchant.hospitalId}`;

  const merchantName = getPaletteText(merchant.merchantName, locale) || merchant.googleName || '';
  const description = getPaletteText(merchant.description, locale) || t('meta_description');
  const title = `${merchantName} | ${t('meta_title')}`;

  return {
    title,
    description,
    alternates: {
      canonical: fullUrl,
      languages: languageAlternates,
    },
    openGraph: {
      title,
      description,
      url: fullUrl,
      type: 'website',
      locale,
      siteName: 'Medipass',
    },
  };
}
