'use client';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import { Checkbox } from '@/app/component/atom/checkbox';
import NextIcon from '@/assets/icons/ic-next.svg';
import React, { useEffect } from 'react';
import { Link } from '@/i18n/routing';
import type { ConsentState } from '@/app/libs/store';

// 동의 항목 타입 정의
type ConsentTranslationKey = 'privacyConsentRequired' | 'ageConfirmationRequired' | 'eventNoticeRequired' | 'sleepAnesthesiaRequired';

type ConsentItem = {
  key: keyof ConsentState;
  translationKey: ConsentTranslationKey;
  hasLink?: boolean;
  linkUrl?: string;
};

// 컴포넌트 외부에 상수로 정의
const CONSENT_ITEMS: ConsentItem[] = [
  { 
    key: 'personalInformation', 
    translationKey: 'privacyConsentRequired', 
    hasLink: true, 
    linkUrl: 'https://assets.seyeclinic.com/terms/privacy-2024-09-27.html' 
  },
  { key: 'adult', translationKey: 'ageConfirmationRequired' },
  { key: 'event', translationKey: 'eventNoticeRequired' },
  { key: 'sleepAnesthesia', translationKey: 'sleepAnesthesiaRequired' },
];

export function AppointmentsAgreementBlock() {
  const t = useTranslations('AppointmentFormBlock');

  const {
    consents,
    setConsent,
    isInValidConsent,
  } = useStore();


  useEffect(() => {
    return () => {
      // 모든 동의 항목 초기화
      CONSENT_ITEMS.forEach(item => setConsent(item.key, false));
    };
  }, [setConsent]);

  return (
    <div className="relative mx-auto h-full w-[345px] bg-white py-6 lg:w-[800px] lg:px-[30px] lg:py-[40px]">
      <div className="flex w-full items-center gap-x-2 self-start lg:gap-x-2.5">
        <p className="text-sm font-bold text-black lg:text-xl">{t('mandatoryAgreement')}</p>
        {isInValidConsent && <p className="text-sm text-red-566">{t('mandatoryAgreementConsentRequired')}</p>}
      </div>
      
      {CONSENT_ITEMS.map((item, index) => (
        <div key={item.key} className={`flex ${item.hasLink ? 'justify-between' : ''} ${index === 0 ? 'pt-4 lg:pt-6' : 'pt-5'}`}>
          <div className="flex items-center gap-x-2.5">
            <Checkbox 
              checked={consents[item.key]} 
              onChange={(value) => setConsent(item.key, value)} 
            />
            <p className="w-full whitespace-pre-wrap text-sm text-black lg:text-base">{t(item.translationKey)}</p>
          </div>
          
          {item.hasLink && item.linkUrl && (
            <Link href={item.linkUrl} className="flex items-center gap-x-0" target="_blank">
              <p className="text-sm text-gray-50 lg:text-base">{t('viewDetails')}</p>
              <NextIcon className="size-6" stroke={'#666'} />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
