'use client';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect } from 'react';
import { useStore } from '@/app/libs/store';
import { useLocale } from 'next-intl';

type MainCategoryBlockProps = {
  categories: MainCategoryModel[];
  initialMainCategoryId?: number;
};

export function MainCategoriesBlock(props: MainCategoryBlockProps) {
  const lang = useLocale();
  const selectedMainCategoryId = useStore((state) => state.selectedMainCategoryId);
  const setSelectedMainCategoryId = useStore((state) => state.setSelectedMainCategoryId);
  const list = props.categories;

  useEffect(() => {
    if (typeof props.initialMainCategoryId === 'number' && props.initialMainCategoryId !== selectedMainCategoryId) {
      setSelectedMainCategoryId(props.initialMainCategoryId);
    }
  }, [props.initialMainCategoryId, selectedMainCategoryId, setSelectedMainCategoryId]);

  return (
    <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-center gap-x-2.5 gap-y-2 bg-white px-6 py-[28px] lg:gap-y-6 lg:px-[61.5px] lg:py-12">
      {list.map((item, index) => {
        const translations = item.translations.find((e) => e.languageType === lang && e.name && e.name.trim() !== '');
        return translations ? (
          <TextButton
            key={index}
            color={selectedMainCategoryId === item.id ? 'black' : 'white'}
            href={`/categories/${item.id}`}
          >
            {translations.name}
          </TextButton>
        ) : undefined;
      })}
    </div>
  );
}
