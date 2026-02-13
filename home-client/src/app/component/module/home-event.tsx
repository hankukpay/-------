'use client';
import clsx from 'clsx';
import { Text, TextAmount, TextEvent } from '@/app/component/atom/text';
import React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import * as _ from 'lodash';
import ArrowRightIcon from '@/assets/icons/ic-arrow-right.svg';
import { Link } from '@/i18n/routing';

type HomeEventProps = {
  event: EventModel;
};

const home = [
  'block group relative isolate w-[200px] h-[200px] bg-gray-10 p-4 gap-x-2.5 flex-shrink-0',
  'lg:w-[300px] lg:h-[300px] lg:p-[30px] lg:gap-x-[162px] cursor-pointer',
];

export function HomeEvent(props: HomeEventProps) {
  const lang = useLocale();
  const t = useTranslations('HomeBestEvent');
  const event = props.event;
  const minAmount = _.min(event.products.filter((e) => e.isEventActive).map((e) => e.amount));
  const translations = props.event.translations.find((t) => t.languageType === lang);
  return translations ? (
    <Link className={clsx(home)} href={`/events/code/${event.code}/products`}>
      <div className="relative flex size-full flex-col">
        <TextEvent />
        <Text type="small-title" value={translations.name} />
        <p className="line-clamp-3 whitespace-pre-wrap break-words pt-2 text-left text-xs text-gray-40 lg:text-sm">{translations.description}</p>
        <div className="absolute bottom-0 flex w-full justify-between">
          <TextAmount isGroup={true} amount={minAmount} />
          <span className="flex h-6 items-center">
            <p className="hidden px-1 text-left font-bold text-black group-hover:text-orange-550 lg:block">{t('viewDetails')}</p>
            <ArrowRightIcon width={24} height={24} className="fill-black group-hover:fill-orange-550" />
          </span>
        </div>
      </div>
    </Link>
  ) : undefined;
}
