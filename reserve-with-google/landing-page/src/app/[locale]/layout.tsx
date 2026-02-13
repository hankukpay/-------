import '../globals.css';
import React from 'react';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { getMessages, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import MedipassLogo from '@/assets/icons/medipass-logo.svg';
import { GlobalMenu } from '../components/GlobalMenu';
import type { Metadata } from 'next';
import { GoogleTagManager } from '@next/third-parties/google';
import { GOOGLE_TAG_MANAGER_ID, META_FACEBOOK_PIXEL_ID } from '@/lib/constants';
import { FacebookPixelModule } from '@/app/components/modules/facebook-pixel.module';
import DatadogInit from '@/app/components/modules/datadog-init';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

function SiteHeader() {
  return (
    <header
      className="flex-shrink-0 min-w-full h-[60px] border-b border-[#892BF4]/10 flex justify-center bg-white text-[#2D2D2D] sticky top-0 z-10">
      <div className="flex justify-between items-center max-w-[800px] px-[24px] lg:px-0 flex-grow h-[60px]">
        <Link
          href={`/`}
          aria-label="Go to home"
          className="relative inline-flex items-center before:absolute before:-inset-2 before:content-[''] before:rounded-sm"
        >
          <MedipassLogo />
        </Link>
        <GlobalMenu />
      </div>
    </header>
  );
}

async function SiteFooter() {
  const t = await getTranslations('site_footer');
  return (
    <footer className="flex-shrink-0 min-w-full py-[50px] flex justify-center items-center bg-white text-[#2D2D2D]">
      <div className="max-w-[800px] flex flex-col lg:flex-row px-[24px] lg:px-0 flex-grow">
        <MedipassLogo />
        <div className="lg:w-8 h-5" />
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <div className="text-[12px] font-bold ">{t('connect_the_health')}</div>
            <div className="text-[12px] font-medium">{t('company_name')}</div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <div className="text-[12px] font-medium">{t('ceo_names')}</div>
            <div className="text-[12px] font-medium">{t('business_registration_number')}</div>
          </div>
          <div className="h-10" />
        </div>
      </div>
    </footer>
  );
}

// TODO responsive design 검수
export default async function LocaleLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  return (
    <html lang={locale} className="h-full">
    <body className="flex flex-col min-h-screen items-center">
    <DatadogInit locale={locale} />
    <NextIntlClientProvider messages={messages}>
      <SiteHeader />
      <main className="flex flex-col flex-grow w-full bg-white text-[#2D2D2D]">
        {children}
      </main>
      <SiteFooter />
    </NextIntlClientProvider>
    <GoogleTagManager gtmId={GOOGLE_TAG_MANAGER_ID} />
    <FacebookPixelModule fpId={META_FACEBOOK_PIXEL_ID} />
    </body>
    </html>
  );
}
