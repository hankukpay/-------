'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { Text } from '@/app/component/atom/text';
import React, { useEffect } from 'react';
import { SearchProductInputModule } from '@/app/component/module/search-product-input.module';
import { useLocale, useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';

export function HomeSearchBlock() {
  const t = useTranslations('HomeSearchBlock');
  const lang = useLocale();
  const suggestionWord = useStore((state) => state.suggestionWord);
  const setSuggestionWord = useStore((state) => state.setSuggestionWord);
  useEffect(() => {
    if (_.isNil(suggestionWord)) {
      setSuggestionWord(lang);
    }
  }, [lang, setSuggestionWord, suggestionWord]);
  return (
    <AdaptiveBox className="relative z-0 h-[244px] bg-gray-10 lg:h-[358px]">
      <div className="mx-auto flex h-full flex-col justify-center pt-20 lg:py-[120px]">
        <Text className="mx-auto text-left text-base font-bold text-black lg:text-2xl" value={t('searchPlaceholder')} />
        <div className="flex w-[277px] justify-between gap-x-2.5 pt-2.5 lg:w-[496px] lg:gap-x-5 lg:pt-10">
          <SearchProductInputModule buttonColor="black" placeholder={suggestionWord} />
        </div>
      </div>
    </AdaptiveBox>
  );
}
