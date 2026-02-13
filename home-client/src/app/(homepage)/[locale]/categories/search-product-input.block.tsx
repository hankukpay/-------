'use client';
import React, { useEffect } from 'react';
import { SearchProductInputModule } from '@/app/component/module/search-product-input.module';
import { useLocale, useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';

export function SearchProductInputBlock() {
  const t = useTranslations('SearchProductInputBlock');
  const lang = useLocale();
  const suggestionWord = useStore((state) => state.suggestionWord);
  const setSuggestionWord = useStore((state) => state.setSuggestionWord);
  useEffect(() => {
    if (_.isNil(suggestionWord)) {
      setSuggestionWord(lang);
    }
  }, [lang, setSuggestionWord, suggestionWord]);
  return (
    <div className="w-full bg-black py-[60px] lg:py-[80px]">
      <div className="pb-5 lg:pb-[40px]">
        <p className="text-center text-base font-bold text-white lg:text-2xl">{t('searchPlaceholder')}</p>
      </div>
      <div className="relative mx-auto flex w-[277px] gap-x-5 lg:w-[496px]">
        <SearchProductInputModule buttonColor="white" placeholder={suggestionWord} />
      </div>
    </div>
  );
}
