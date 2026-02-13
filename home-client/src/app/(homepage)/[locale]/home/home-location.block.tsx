'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { Text } from '@/app/component/atom/text';
import React from 'react';
import { useTranslations } from 'next-intl';

export function HomeLocationBlock() {
  const t = useTranslations('HomeLocationBlock');
  return (
    <AdaptiveBox className="relative bg-white">
      <div className="mx-auto grid h-[556px] place-items-center px-6 py-[91px] lg:h-[640px] lg:py-[80px]">
        <Text value={t('locationTitle')} className="text-center text-base font-bold lg:text-2xl" />
        <iframe
          className="h-[222px] max-w-[333px] pt-10 lg:h-[312px] lg:w-[411px]"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1582.6250996140109!2d127.02339505686562!3d37.50201669298469!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x357ca3aecc84f76b%3A0x528d22dc01694cff!2z7IS47JiI7YG066as64uJ!5e0!3m2!1sen!2sus!4v1725958491715!5m2!1sen!2sus"
          allowFullScreen={false}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
        <Text value={t('clinicAddress')} className="pt-10 text-sm lg:text-base" />
        <Text value={t('locationDescription')} className="pt-1 text-sm text-gray-50 lg:pt-2.5 lg:text-base" />
      </div>
    </AdaptiveBox>
  );
}
