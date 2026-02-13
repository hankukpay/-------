'use client';

import {
    Button,
    FieldError,
    Input,
    ListBox,
    ListBoxItem,
    ListLayout,
    Popover,
    Select,
    SelectValue,
    Text,
    TextField,
    Virtualizer,
} from 'react-aria-components';
import React from 'react';
import {useTranslations} from 'next-intl';
import IcDown from '@/assets/icons/ic-down.svg';
import {getName, registerLocale} from 'i18n-iso-countries';
import enData from 'i18n-iso-countries/langs/en.json';
import koData from 'i18n-iso-countries/langs/ko.json';
import zhData from 'i18n-iso-countries/langs/zh.json';
import jaData from 'i18n-iso-countries/langs/ja.json';
import {PhoneNumberUtil} from 'google-libphonenumber';
import {useCodeSending} from '@/app/components/hooks/useCodeSending';
import {useCodeVerification} from '@/app/components/hooks/useCodeVerification';
import {sendPhoneAuthCode} from '@/lib/server/actions/send-phone-auth-code';
import {getFlagEmoji} from '@/lib/utils/get-flag-emoji';
import {FormLabel} from '@/app/components/forms/FormLabel';

registerLocale(enData);
registerLocale(koData);
registerLocale(zhData);
registerLocale(jaData);

const phoneUtils = PhoneNumberUtil.getInstance();
const regions = phoneUtils.getSupportedRegions();
const codeItems = regions
  .map((region) => ({
    key: region,
    name: {
      en: getName(region, 'en'),
      ko: getName(region, 'ko'),
      zh: getName(region, 'zh'),
      ja: getName(region, 'ja'),
    },
    code: phoneUtils.getCountryCodeForRegion(region),
  }))
  .filter((item) => item.name.en && item.name.ko && item.name.zh && item.name.ja)
  .filter((item) => (
    !([
      'AG', 'AI', 'AS', 'BB', 'BM', 'BS', 'DM', 'DO', 'GD', 'JM', 'KN', 'KY', 'LC', 'MP', 'MS', 'PR', 'SX', 'TC', 'TT', 'VC', 'VG', 'VI',
      'GG', 'IM', 'JE',
      'SJ',
      'CC', 'CX',
    ].includes(item.key))
  ))
  .sort((a, b) => a.code - b.code);

export function VerifyPhone({ merchantName, locale, validateField, onFieldError }: {
  merchantName: string,
  locale: string,
  validateField: (fieldName: string) => boolean,
  onFieldError: (fieldName: string, error: string) => void,
}) {
  const t = useTranslations('verify_phone');
  const tFields = useTranslations('input_booking_info');
  const defaultRegionForLocale: Record<typeof locale, string> = {
    'ko': 'KR',
    'en': 'US',
    'zh': 'TW',
    'ja': 'JP',
  };
  const [selectedCountryCode, setSelectedCountryCode] = React.useState(defaultRegionForLocale[locale] ?? 'KR');
  const phoneInputRef = React.useRef<HTMLInputElement>(null);
  const verificationCodeInputRef = React.useRef<HTMLInputElement>(null);

  const { isSending, setIsSending, hasSentCode, cooldown, startCooldown } = useCodeSending();
  const { verifyCooldown, startVerifyCooldown } = useCodeVerification();

  const handleSendCode = () => {
    const isValidPhone = validateField('phone');
    if (!isValidPhone) {
      return;
    }
    const countryCode = selectedCountryCode;
    const phone = phoneInputRef.current?.value;
    if (countryCode && phone) {
      setIsSending(true);
      sendPhoneAuthCode(merchantName, countryCode, phone, locale).then((result) => {
        if (result.success) {
          startCooldown(10);
          startVerifyCooldown(300);
        } else if (result.error) {
          onFieldError('phone', result.error);
        }
      }).finally(() => setIsSending(false));
    }
  };

  const sendButtonText = hasSentCode ? t('resend') : t('send');

  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <div className="flex lg:max-w-[740px] flex-col items-center gap-6">
        <div className="flex w-full justify-start">
          <p className="text-xl font-bold">{t('title')}</p>
        </div>
        <div className="w-full flex flex-col">
          <div className="flex gap-5 items-start">
            <input type="hidden" name="countryCode" value={selectedCountryCode} />
            <Select className="group w-32" selectedKey={selectedCountryCode} isRequired
                    onSelectionChange={(key) => setSelectedCountryCode(key as string)}>
              <FormLabel isRequired>{tFields('country_code_label')}</FormLabel>
              <Button
                className="flex w-32 h-12 items-center px-4 border-1 border-[#CCCCCC] cursor-pointer group-data-[disabled]:bg-[#F7F7F7] group-data-[disabled]:opacity-50">
                <SelectValue<typeof codeItems[number]> className="flex flex-1 items-center text-left text-base">
                  {({ selectedItem }) =>
                    selectedItem && (
                      <>
                        <span className="text-xl">{getFlagEmoji(selectedItem.key)}</span>
                        <span className="whitespace-pre">{`  +${selectedItem.code}`}</span>
                      </>
                    )
                  }
                </SelectValue>
                <IcDown className="transition-transform duration-200 group-data-open:rotate-180" />
              </Button>
              <Popover className="w-[250px]">
                <Virtualizer
                  layout={ListLayout}
                  layoutOptions={{ estimatedRowHeight: 40, padding: 4 }}
                >
                  <ListBox items={codeItems} aria-label="Country code list"
                           className="border-[#CCCCCC] border-1 h-62 overflow-y-auto bg-white">
                    {(item) =>
                      <ListBoxItem id={item.key}
                                   className="flex h-10 pl-4 items-center pr-6 hover:bg-[#F7F7F7] text-base gap-2"
                                   textValue={item.name[locale as keyof typeof item.name] ?? ''}
                      >
                        <p className="text-xl">{getFlagEmoji(item.key)}</p>
                        <p className="truncate">{item.name[locale as keyof typeof item.name] ?? ''}</p>
                        <p>{item.code}</p>
                      </ListBoxItem>
                    }
                  </ListBox>
                </Virtualizer>
              </Popover>
            </Select>
            <TextField name="phone" className="flex-1 group"
                       type="tel" isRequired minLength={7} maxLength={20}
                       onChange={() => onFieldError('phone', '')}>
              <FormLabel isRequired>{tFields('phone_label')}</FormLabel>
              <Input
                ref={phoneInputRef}
                placeholder={t('phone_placeholder')}
                className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none group-data-[readonly]:bg-[#F7F7F7] group-data-[readonly]:opacity-50"
                onChange={() => onFieldError('phone', '')}
              />
              <div className="h-6 flex flex-row-reverse justify-between">
                {cooldown > 0 ?
                  <Text slot="description" className="text-[#892BF4] text-sm align-top">
                    {t('resend_cooldown', { cooldown })}
                  </Text> : <div />
                }
                <FieldError className="text-[#FF2E2E] text-sm align-top" />
              </div>
            </TextField>
            <Button
              className="h-12 bg-black w-18.5 mt-6 text-white text-base font-bold data-[disabled]:bg-[#CCCCCC] cursor-pointer data-[disabled]:cursor-not-allowed"
              onPress={handleSendCode}
              isDisabled={isSending || cooldown > 0}
            >
              {sendButtonText}
            </Button>
          </div>
          <div className="flex gap-5">
            <TextField
              name="verificationCode" className="flex-1 group" aria-label="Verification code"
              isRequired type="text" minLength={6} maxLength={6} pattern="[0-9]*"
              isReadOnly={!hasSentCode}
              onChange={() => onFieldError('verificationCode', '')}
            >
              <FormLabel isRequired>{t('verification_code_label')}</FormLabel>
              <Input
                ref={verificationCodeInputRef}
                placeholder={t('verification_code_placeholder')}
                className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none group-data-[readonly]:bg-[#F7F7F7] group-data-[readonly]:opacity-50"
                onChange={() => onFieldError('verificationCode', '')}
              />
              <div className="h-6 flex flex-row-reverse justify-between">
                {verifyCooldown > 0 ?
                  <Text slot="description" className="text-[#892BF4] text-sm align-top justify-self-end">
                    {t('verify_cooldown', { minutes: Math.floor(verifyCooldown / 60), seconds: verifyCooldown % 60 })}
                  </Text> : <div />
                }
                <FieldError className="text-[#FF2E2E] text-sm align-top" />
              </div>
            </TextField>
          </div>
          <ul className="bg-[#F7F7F7] p-4 text-[#666666] text-sm list-disc list-inside">
            <li>{t('instruction')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
