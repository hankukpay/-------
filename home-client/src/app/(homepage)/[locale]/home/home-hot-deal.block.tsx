'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { Text } from '@/app/component/atom/text';
import { HotDeal } from '@/app/component/module/hot-deal';
import React from 'react';
import { useTranslations } from 'next-intl';

type HotDealBlockProps = {
  products: ProductModel[];
};

export function HotDealBlock(props: HotDealBlockProps) {
  const t = useTranslations('HotDealBlock');
  const products = props.products;
  return (
    <div className="pb-30 pt-[60px] lg:py-20">
      <AdaptiveBox>
        <div className="flex w-full flex-col items-start px-[24px] lg:px-[100px]">
          <Text className="text-left text-base font-bold text-black lg:text-2xl" value={t('hotDealTitle')} />
          <Text className="pt-[2px] text-left text-sm text-gray-40 lg:pt-2 lg:text-base" value={t('hotDealDescription')} />
          <div className="custom-scrollbar-light hidden w-full overflow-x-auto py-10 lg:block">
            <div className="flex gap-5">
              {products.map((product, index) => {
                return <HotDeal key={index} product={product}></HotDeal>;
              })}
            </div>
          </div>
        </div>
      </AdaptiveBox>
      <div className="block w-screen overflow-x-auto pt-5 scrollbar-hide lg:hidden">
        <div className="flex gap-[10px] pl-6">
          {products.map((product, index) => {
            return <HotDeal key={index} product={product}></HotDeal>;
          })}
        </div>
      </div>
    </div>
  );
}
