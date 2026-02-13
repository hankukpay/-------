'use client';
import React from 'react';
import { useLocale } from 'next-intl';

type SubCategoryDetailBlockProps = {
  subCategory: SubCategoryModel;
};

export function SubCategoryDetailBlock(prop: SubCategoryDetailBlockProps) {
  const lang = useLocale();
  const subCategory = prop.subCategory;
  const translate = subCategory.translations.find((t) => t.languageType === lang);
  return (
    <div className="w-full bg-black py-10 lg:pb-[78px] lg:pt-[80px]">
      <div className="mx-auto min-w-[345px] max-w-[800px] px-6">
        {translate ? (
          <>
            <h1 className="text-center text-base font-bold text-white lg:text-2xl">{translate.name}</h1>
            <p className="whitespace-pre-wrap break-normal pt-5 text-center text-sm text-white lg:text-base">{translate.description}</p>
          </>
        ) : undefined}
      </div>
    </div>
  );
}
