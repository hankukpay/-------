'use client';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect } from 'react';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';
import { SearchedProductsModule } from '@/app/component/module/searched-products.module';
import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

type SearchedProductsBlockProps = {
  word: string;
  products: ProductModel[];
};

export function SearchedProductsBlock(props: SearchedProductsBlockProps) {
  const t = useTranslations('SearchedProductsBlock');
  const setSearchWord = useStore((state) => state.setSearchWord);
  const router = useRouter();

  useEffect(() => {
    setSearchWord(props.word.trim());
  }, [props.word, setSearchWord]);

  return _.isEmpty(props.products) ? (
    <div className="w-full py-[120px] lg:py-[200px]">
      <p className="text-center text-base font-bold text-black lg:text-2xl">{t('noResultsMessage')}</p>
      <div className="pt-2">
        <p className="text-center text-sm text-gray-40 lg:text-base">{t('searchSuggestion')}</p>
        <p className="text-center text-sm text-gray-40 lg:text-base">{t('searchExample')}</p>
      </div>
      <div className="flex flex-none justify-center pt-5">
        <TextButton
          color="black"
          onClick={() => {
            router.push('/categories');
          }}
        >
          {t('goBackButton')}
        </TextButton>
      </div>
    </div>
  ) : (
    <div className="mx-auto w-full">
      <div className="w-full pb-[20px] pt-[24px] lg:pb-[40px] lg:pt-[60px]">
        <p className="text-center text-base font-bold text-black lg:text-2xl">{`'${props.word}' ${t('searchResultsCount', { count: props.products.length })}`}</p>
      </div>
      <SearchedProductsModule products={props.products} />
    </div>
  );
}
