'use client';

import { Checkbox } from '@/app/components/Checkbox';
import { Link } from '@/i18n/navigation';
import IcNext from '@/assets/icons/ic-next.svg';
import { CheckboxGroup, FieldError } from 'react-aria-components';
import { useTranslations } from 'next-intl';

export function AgreementChecker() {
  const t = useTranslations('agreements');
  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <CheckboxGroup className="flex lg:max-w-[740px] flex-col items-center gap-6" aria-label="Consents">
        <div className="flex flex-wrap w-full justify-start items-center gap-2.5">
          <p className="text-xl font-bold">{t('title')}</p>
          <FieldError className="text-[#FF2E2E] text-sm font-medium">{t('error_message')}</FieldError>
        </div>
        <div className="w-full flex flex-col justify-start gap-5">
          <div className="flex lg:flex-row flex-col lg:justify-between">
            <Checkbox name="privacyConsent" value="privacyConsentChecked" isRequired>{t('privacy_consent')}</Checkbox>
            <Link
              className="flex gap-1 cursor-pointer self-end"
              href={'https://assets.medipass.me/booking/privacy-2025-06-13.html'}
              target="_blank"
            >
              <p className="text-[#892BF4]">{t('view_details')}</p>
              <IcNext />
            </Link>
          </div>
          <Checkbox name="ageConsent" value="ageConsentChecked" isRequired>{t('age_consent')}</Checkbox>
          <Checkbox name="foreignMessengerConsent" value="foreignMessengerConsentChecked" isRequired>
            {t('foreign_messenger_consent')}
          </Checkbox>
        </div>
      </CheckboxGroup>
    </div>
  );
}
