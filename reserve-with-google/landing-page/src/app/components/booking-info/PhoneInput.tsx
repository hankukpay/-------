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
  TextField,
  Virtualizer,
} from 'react-aria-components';
import { useTranslations } from 'next-intl';
import IcDown from '@/assets/icons/ic-down.svg';
import { getName, registerLocale } from 'i18n-iso-countries';
import enData from 'i18n-iso-countries/langs/en.json';
import koData from 'i18n-iso-countries/langs/ko.json';
import zhData from 'i18n-iso-countries/langs/zh.json';
import jaData from 'i18n-iso-countries/langs/ja.json';
import { PhoneNumberUtil } from 'google-libphonenumber';
import { getFlagEmoji } from '@/lib/utils/get-flag-emoji';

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
  .sort((a, b) => (a.code - b.code));

export function PhoneInput({ locale, onFieldError }: {
  locale: string,
  onFieldError: (fieldName: string, error: string) => void
}) {
  const t = useTranslations('input_booking_info');
  const defaultRegionForLocale: Record<typeof locale, string> = {
    'ko': 'KR',
    'en': 'US',
    'zh': 'TW',
    'ja': 'JP',
  };
  return (
    <div className="flex gap-5 items-start">
      <Select className="group w-32" name="countryCode" defaultSelectedKey={defaultRegionForLocale[locale] ?? 'KR'} isRequired>
        <FormLabel isRequired>{t('country_code_label')}</FormLabel>
        <Button className="flex w-32 h-12 items-center px-4 border-1 border-[#CCCCCC] cursor-pointer">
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
      <TextField name="phone" className="flex-1" type="tel" isRequired minLength={7}
                 maxLength={20}>
        <FormLabel isRequired>{t('phone_label')}</FormLabel>
        <Input
          placeholder={t('phone_placeholder')}
          className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none"
          onChange={() => onFieldError('phone', '')}
        />
        <div className="h-6">
          <FieldError className="text-[#FF2E2E] text-sm align-top" />
        </div>
      </TextField>
    </div>
  );
}
import { FormLabel } from '@/app/components/forms/FormLabel';
