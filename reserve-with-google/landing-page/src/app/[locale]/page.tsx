import React from 'react';
import {Link} from '@/i18n/navigation';
import {getTranslations} from 'next-intl/server';
import IcLocation from '@/assets/icons/ic-location.svg';
import IcHome from '@/assets/icons/ic-home.svg';
import {getMerchants} from '@/lib/server/actions/get-merchant';
import {getPaletteText, Locale} from '@/lib/server/actions/type';
import {routing} from '@/i18n/routing';
import type {Metadata} from 'next';

type Merchant = Awaited<ReturnType<typeof getMerchants>>[number];

function MerchantCard({
  merchant,
  cta,
  locale,
  locationLabel,
  homepageLabel,
}: {
  merchant: Merchant;
  cta: string;
  locale: Locale;
  locationLabel: string;
  homepageLabel: string;
}) {
  const entityUrl = (merchant.homepage ?? '').replace(/\/$/, '');
  const locationUrl = merchant.googleLink ?? '';
  const merchantName = getPaletteText(merchant.merchantName, locale);
  const merchantDescription = getPaletteText(merchant.description, locale);
  const merchantAddress =
    locale === 'ko' ? merchant.addressKo : (merchant.addressEn || merchant.addressKo);

  return (
    <article className="border border-[#EEE] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)] p-5 flex flex-col gap-3 h-full">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold text-[#0F0F0F]">{merchantName}</h3>
            {merchantDescription ? (
              <p
                className="text-sm text-[#555555] leading-6 whitespace-pre-line overflow-hidden line-clamp-6"
              >
                {merchantDescription}
              </p>
            ) : null}
          </div>

      <div className="flex flex-wrap gap-4 text-sm text-[#444444]">
        {merchantAddress ? (
          locationUrl ? (
            <Link
              className="relative inline-flex items-center gap-2 text-[#2D2D2D] underline before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
              href={locationUrl}
              target="_blank"
            >
              <IcLocation className="shrink-0" />
              <span>
                <span className="font-semibold text-[#2D2D2D]">{locationLabel}</span> {merchantAddress}
              </span>
            </Link>
          ) : (
            <div className="inline-flex items-center gap-2">
              <IcLocation className="shrink-0" />
              <span>
                <span className="font-semibold text-[#2D2D2D]">{locationLabel}</span> {merchantAddress}
              </span>
            </div>
          )
        ) : null}
        {entityUrl ? (
          <Link
            className="relative inline-flex items-center gap-2 text-[#2D2D2D] underline before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
            href={entityUrl}
            target="_blank"
          >
            <IcHome className="shrink-0" />
            <span>{homepageLabel}</span>
          </Link>
        ) : null}
      </div>

      <div className="mt-auto pt-1">
        <Link
          href={`/google/${merchant.hospitalId}`}
          className="relative w-full inline-flex items-center justify-center px-4 py-2 bg-[#892BF4] text-white text-sm font-bold shadow-[0_10px_20px_rgba(137,43,244,0.25)] min-w-[160px] transition-transform duration-150 hover:-translate-y-[1px] hover:shadow-[0_14px_28px_rgba(137,43,244,0.32)] rounded-sm before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
        >
          {cta}
        </Link>
      </div>
    </article>
  );
}

export async function generateMetadata({params}: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'home'});
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? '').replace(/\/$/, '');
  const localePath = `/${locale}`;
  const localizedUrl = baseUrl ? `${baseUrl}${localePath}` : localePath;
  const languageAlternates = routing.locales.reduce<Record<string, string>>((acc, lang) => {
    const href = baseUrl ? `${baseUrl}/${lang}` : `/${lang}`;
    acc[lang] = href;
    return acc;
  }, {});
  languageAlternates['x-default'] = baseUrl ? `${baseUrl}/${routing.defaultLocale}` : `/${routing.defaultLocale}`;

  return {
    title: t('meta_title'),
    description: t('meta_description'),
    alternates: {
      canonical: localizedUrl,
      languages: languageAlternates,
    },
    openGraph: {
      title: t('meta_title'),
      description: t('meta_description'),
      url: localizedUrl,
      type: 'website',
      locale,
      siteName: 'Medipass',
    },
  };
}

export default async function HomePage({params}: { params: Promise<{ locale: Locale }> }) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'home'});
  const merchants = await getMerchants();

  return (
    <div className="w-full flex flex-col items-center">
      <section className="w-full bg-[#F7F7F7] border-b border-[#EAE2F9]">
        <div className="max-w-[800px] w-full mx-auto px-6 lg:px-0 py-12 lg:py-16 flex flex-col items-center gap-4 text-center">
          <div className="px-3 py-1 bg-white border border-[#E6DFF8] text-[#892BF4] text-[12px] font-bold uppercase tracking-[0.08em] rounded-full">
            {t('badge')}
          </div>
          <h1 className="text-3xl leading-[1.2] font-bold text-[#111111] text-balance">{t('title')}</h1>
          <p className="text-base lg:text-lg text-[#555555] whitespace-pre-line max-w-[640px]">
            {t('description')}
          </p>
        </div>
      </section>

      <section className="w-full flex justify-center bg-white">
        <div className="max-w-[800px] w-full px-6 lg:px-0 py-10 lg:py-14 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-[#111111]">{t('list_title')}</h2>
            <p className="text-sm text-[#666666]">{t('list_description', {count: merchants.length})}</p>
          </div>

          {merchants.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {merchants.map((merchant) => (
                <MerchantCard
                  key={merchant.hospitalId}
                  merchant={merchant}
                  cta={t('cta')}
                  locale={locale}
                  locationLabel={t('location')}
                  homepageLabel={t('homepage')}
                />
              ))}
            </div>
          ) : (
            <div className="border border-[#EEE] bg-[#F7F7F7] text-center text-[#444444] py-8 px-6">
              {t('empty')}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
