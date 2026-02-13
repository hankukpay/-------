'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { Text } from '@/app/component/atom/text';
import { TextButton } from '@/app/component/atom/button';
import { HomeSubCategory } from '@/app/component/module/sub-category';
import React, { useEffect } from 'react';
import { useStore } from '@/app/libs/store';
import { getSubCategoriesByMainCategoryId } from '@/app/libs/action/sub-category.actions';
import * as _ from 'lodash';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { DetailIcon } from '@/app/component/atom/detail-icon';

type HomeCategoryBlockProps = {
  mainCategories: MainCategoryModel[];
};

export function HomeCategoryBlock(props: HomeCategoryBlockProps) {
  const t = useTranslations('HomeCategoryBlock');
  const lang = useLocale();
  const mainCategories = props.mainCategories;
  const selectedMainCategoryId = useStore((state) => state.selectedMainCategoryId);
  const setSelectedMainCategoryId = useStore((state) => state.setSelectedMainCategoryId);
  const subCategories = useStore((state) => state.subCategories);
  const setSubCategories = useStore((state) => state.setSubCategories);

  useEffect(() => {
    if (mainCategories.length === 0) {
      return;
    }

    if (_.isNil(selectedMainCategoryId)) {
      const fallbackId = mainCategories[1]?.id ?? mainCategories[0].id;
      setSelectedMainCategoryId(fallbackId);
      return;
    }

    const fetchSubCategories = async () => {
      const list = await getSubCategoriesByMainCategoryId(selectedMainCategoryId);
      setSubCategories(list);
    };

    fetchSubCategories();
  }, [mainCategories, selectedMainCategoryId, setSelectedMainCategoryId, setSubCategories]);

  return (
    <div className="bg-black pb-30 pt-[60px] lg:py-20">
      <AdaptiveBox>
        <div className="flex w-full flex-col items-start px-6 lg:px-[100px]">
          <div className="flex w-full items-start justify-between">
            <div className="flex flex-col">
              <Text className="text-left text-base font-bold text-white lg:text-2xl" value={t('categoryTitle')} />
              <Text className="pt-[2px] text-left text-sm text-gray-40 lg:pt-2 lg:text-base" value={t('categoryDescription')} />
            </div>
            <Link href="/categories">
              <div className="block lg:hidden">
                <DetailIcon className="gap-1" iconFill="fill-white">
                  <p className="text-base font-bold text-white">{t('viewDetails')}</p>
                </DetailIcon>
              </div>
              <div className="hidden lg:block">
                <DetailIcon className="gap-2.5" iconFill="fill-white">
                  <p className="text-base font-bold text-white">{t('viewAllCategories')}</p>
                </DetailIcon>
              </div>
            </Link>
          </div>
          <div className="hidden w-full lg:block">
            <div className="flex w-full flex-wrap justify-center gap-2.5 py-10">
              {mainCategories.map((mainCategory, index) => {
                const id = mainCategory.id;
                const translated = mainCategory.translations.find((t) => t.languageType === lang && t.name && t.name.trim() !== '');
                return translated ? (
                  <TextButton
                    key={index}
                    color={selectedMainCategoryId === mainCategory.id ? 'white' : 'black'}
                    onClick={() => {
                      setSelectedMainCategoryId(id);
                    }}
                  >
                    {translated.name}
                  </TextButton>
                ) : undefined;
              })}
            </div>
            <div className="custom-scrollbar-dark flex w-full overflow-x-auto pb-10">
              <div className="flex gap-5">
                {subCategories.map((subCategory, index) => {
                  return <HomeSubCategory key={index} type="home" category={subCategory}></HomeSubCategory>;
                })}
              </div>
            </div>
          </div>
        </div>
      </AdaptiveBox>
      <div className="block lg:hidden">
        <div className="flex w-screen overflow-x-auto pt-5 scrollbar-hide">
          <div className="flex gap-2.5 pl-6 lg:pl-[100px] xl:px-[calc((100vw-1600px)/2+100px)]">
            {mainCategories.map((mainCategory, index) => {
              const id = mainCategory.id;
              const translated = mainCategory.translations.find((t) => t.languageType === lang && t.name && t.name.trim() !== '');
              return translated ? (
                <TextButton
                  key={index}
                  color={selectedMainCategoryId === mainCategory.id ? 'white' : 'black'}
                  onClick={() => {
                    setSelectedMainCategoryId(id);
                  }}
                >
                  {translated.name}
                </TextButton>
              ) : undefined;
            })}
          </div>
        </div>
        <div className="flex w-screen overflow-x-auto pt-4 scrollbar-hide">
          <div className="flex gap-5 pl-6 lg:pl-[100px] xl:px-[calc((100vw-1600px)/2+100px)]">
            {subCategories.map((subCategory, index) => {
              return <HomeSubCategory key={index} type="home" category={subCategory}></HomeSubCategory>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
