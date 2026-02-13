'use client';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import Image from 'next/image';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { TextButton } from '@/app/component/atom/button';

export function HomeBannerBlock() {
  const t = useTranslations('HomeBanner');
  const router = useRouter();
  const onClickHandler = () => {
    router.push('/events');
  };
  return (
    <AdaptiveBox className="!relative h-[640px] w-full bg-black lg:h-[840px]">
      <Image
        loader={() => `https://assets.seyeclinic.com/main-banner.png`}
        src="main-banner.png"
        quality={100}
        alt="main-banner"
        fill={true}
        priority={true}
        className="mx-auto object-cover"
      />
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <div className="absolute left-1/2 top-[215px] w-full -translate-x-1/2 lg:top-[276px]">
        <p className="text-center text-4xl/[43px] font-medium text-white [text-shadow:0_6px_18px_rgba(0,0,0,0.45),0_0_28px_rgba(255,255,255,0.9)] lg:text-[70px]/[74px]">
          See Your Beauty
        </p>
        <p className="text-center text-base text-white [text-shadow:0_4px_12px_rgba(0,0,0,0.35),0_0_18px_rgba(255,255,255,0.85)] lg:pt-3 lg:text-2xl">{`${t('bannerTitle')} ${t('clinicName')}`}</p>
        <div className="flex w-full justify-center justify-items-center pt-[60px] lg:pt-[100px]">
          <TextButton color="white" className="px-4 py-2 lg:px-6 lg:py-3" onClick={onClickHandler}>
            {t('eventLink')}
          </TextButton>
        </div>
      </div>
    </AdaptiveBox>
  );
}
