'use client';
import { useStore } from '@/app/libs/store';
import SearchIcon from '@/assets/icons/ic-seach.svg';
import { Input } from '@/app/component/atom/input';
import { TextButton } from '@/app/component/atom/button';
import * as _ from 'lodash';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';

type SearchProductInputModuleProps = {
  buttonColor: 'black' | 'white';
  placeholder?: string;
};

export function SearchProductInputModule(props: SearchProductInputModuleProps) {
  const t = useTranslations('SearchedProductsBlock');
  const router = useRouter();
  const searchWord = useStore((state) => state.searchWord);
  const setSearchWord = useStore((state) => state.setSearchWord);
  const f = async () => {
    const trimmed = _.trim(searchWord);
    if (!_.isNil(trimmed) && trimmed !== '') {
      router.push(`/products/search?word=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      await f();
    }
  };
  return (
    <>
      <div className="relative flex-1">
        <SearchIcon className="absolute start-4 top-2 z-10 size-6 lg:top-3" />
        <Input
          className="py-2 pl-[46px] pr-3 text-base lg:px-4 lg:py-3 lg:pl-[50px]"
          placeholder={props.placeholder ?? ''}
          value={searchWord ?? ''}
          onChange={(e) => setSearchWord(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e)}
        />
      </div>
      <TextButton color={props.buttonColor} onClick={() => f()}>
        {t('searchButton')}
      </TextButton>
    </>
  );
}
