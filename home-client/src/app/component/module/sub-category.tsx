'use client';
import clsx from 'clsx';
import React from 'react';
import { Text, TextAmount, TextEvent } from '@/app/component/atom/text';
import { useLocale, useTranslations } from 'next-intl';
import * as _ from 'lodash';
import { remain } from '@/app/libs/utils';
import { Link } from '@/i18n/routing';
import ArrowRightIcon from '@/assets/icons/ic-arrow-right.svg';

type SubCategoryProps = {
  type?: 'home' | 'main';
  category: SubCategoryProductsModel;
};

export function SubCategory(props: SubCategoryProps) {
  const lang = useLocale();
  const t = useTranslations('SubCategory');
  const category = props.category;
  const products = category.eventProducts;
  const eventProducts = category.eventProducts.filter((p) => p.isEventActive === true);
  const translated = category.translations.find((t) => t.languageType === lang);
  const minAmount = _.min(products.map((cur) => cur.amount));
  return translated ? (
    <div className="mx-auto h-[184px] w-full px-[25px] lg:h-[300px] lg:px-[100px]">
      <Link
        className="group relative mx-auto block h-full min-w-0 max-w-[345px] cursor-pointer bg-gray-10 p-4 lg:max-w-[800px] lg:p-[30px]"
        href={`/categories/code/${category.code}/products`}
      >
        {_.isEmpty(eventProducts) ? undefined : <TextEvent remain={remain(eventProducts[0].eventEndAt)} />}
        <Text type="title" value={translated.name} />
        <Text type="description" value={translated.description} className="line-clamp-3 whitespace-pre-wrap" />
        <div className="absolute bottom-4 left-0 flex w-full justify-between px-4 lg:bottom-[30px] lg:px-[30px]">
          <TextAmount amount={minAmount} isGroup={true} />
          <span className="flex h-6 items-center">
            <p className="hidden px-1 text-left text-base font-bold text-black group-hover:text-orange-550 lg:block">{t('viewDetails')}</p>
            <ArrowRightIcon width={24} height={24} className="fill-black group-hover:fill-orange-550" />
          </span>
        </div>
      </Link>
    </div>
  ) : undefined;
}

export function HomeSubCategory(props: SubCategoryProps) {
  const lang = useLocale();
  const t = useTranslations('SubCategory');
  const category = props.category;
  const products = category.eventProducts;
  const eventProducts = category.eventProducts.filter((p) => p.isEventActive);
  const translated = category.translations.find((t) => t.languageType === lang);
  const minAmount = _.min(products.map((cur) => cur.amount));
  return translated ? (
    <Link
      className={clsx(['group relative isolate block size-[200px] cursor-pointer gap-x-2.5 bg-white p-4', 'lg:size-[300px] lg:gap-x-[162px] lg:p-[30px]'])}
      href={`/categories/code/${category.code}/products`}
    >
      <div className="relative flex size-full flex-col">
        {_.isEmpty(eventProducts) ? undefined : <TextEvent remain={remain(eventProducts[0].eventEndAt)} />}
        {props.type === 'home' ? <Text type="title" value={translated.name} /> : <Text type="title" value={translated.name} />}
        <Text type="description" value={translated.description} className="line-clamp-3 whitespace-pre-wrap" />
        <div className="absolute bottom-0 flex w-full justify-between">
          <TextAmount amount={minAmount} isGroup={true} />
          <span className="flex h-6 items-center">
            <p className="hidden px-1 text-left text-base font-bold text-black group-hover:text-orange-550 lg:block">{t('viewDetails')}</p>
            <ArrowRightIcon width={24} height={24} className="fill-black group-hover:fill-orange-550" />
          </span>
        </div>
      </div>
    </Link>
  ) : undefined;
}
