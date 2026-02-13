'use client';
import clsx from 'clsx';
import React from 'react';
import { Text, TextAmount, TextEvent } from '@/app/component/atom/text';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import dayjs from 'dayjs';
import { remain } from '@/app/libs/utils';
import * as _ from 'lodash';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import ArrowRightIcon from '@/assets/icons/ic-arrow-right.svg';

dayjs.extend(utc);
dayjs.extend(timezone);

type EventProps = {
  model: EventModel;
};

export function EventListItem(props: EventProps) {
  const lang = useLocale();
  const t = useTranslations('HomeBestEvent');
  const model = props.model;
  const translation = model.translations.find((x) => x.languageType === lang);
  const products = model.products;
  const minAmount = _.min(products.map((e) => e.amount));
  return translation ? (
    <Link
      className={clsx(['group isolate block gap-x-2.5 bg-white p-4', 'w-[345px] grow cursor-pointer lg:w-[800px] lg:p-[30px]'])}
      href={`/events/code/${model.code}/products`}
    >
      <div className="flex flex-col justify-between">
        <TextEvent remain={remain(products[0].eventEndAt)} />
        <Text type="title" value={translation.name ?? ''} />
        <Text type="description" value={translation.description ?? ''} className="line-clamp-3 whitespace-pre-wrap py-2.5 lg:pb-[30px] lg:pt-5" />
        <div className="bottom-0 flex w-full items-end justify-between">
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

export function EventDetail(props: EventProps) {
  const lang = useLocale();
  const model = props.model;
  const translation = model.translations.find((x) => x.languageType === lang);
  const products = model.products;
  const minAmount = _.min(products.map((e) => e.amount));
  return translation ? (
    <div className={clsx(['isolate gap-x-2.5 bg-white', 'w-full max-w-[345px] lg:max-w-[800px]'])}>
      <div className="flex flex-col justify-between p-4 lg:p-[30px]">
        <TextEvent remain={remain(products[0].eventEndAt)} />
        <Text type="title" value={translation.name ?? ''} />
        <Text type="description" value={translation.description ?? ''} className="line-clamp-3 whitespace-pre-wrap py-2.5 lg:pb-[30px] lg:pt-5" />
        <div className="bottom-0 flex w-full items-end justify-between">
          <TextAmount amount={minAmount} isGroup={true} />
        </div>
      </div>
    </div>
  ) : undefined;
}
