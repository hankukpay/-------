'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { DetailIcon } from '@/app/component/atom/detail-icon';
import { HomeEvent } from '@/app/component/module/home-event';
import React from 'react';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

type HomeBestEventProps = {
  events: EventModel[];
};

export function HomeBestEvent(props: HomeBestEventProps) {
  const t = useTranslations('HomeBestEvent');
  const events = props.events;
  return (
    <div className="pb-30 pt-[60px] lg:hidden">
      <AdaptiveBox>
        <div className="flex w-full justify-between px-[24px]">
          <div className="flex flex-col">
            <p className="text-left text-base font-bold text-black">{t('bestEventTitle')}</p>
            <p className="pt-[2px] text-left text-sm text-gray-50">{t('bestEventDescription')}</p>
          </div>
          <Link href="/events">
            <DetailIcon className="gap-1" iconFill="fill-black">
              <p className="px-1 text-sm font-bold text-black">{t('viewDetails')}</p>
            </DetailIcon>
          </Link>
        </div>
      </AdaptiveBox>
      <div className="flex overflow-x-auto pt-5 scrollbar-hide">
        <div className="flex gap-2.5 pl-6">
          {events.map((event, index) => {
            return <HomeEvent key={index} event={event}></HomeEvent>;
          })}
        </div>
      </div>
    </div>
  );
}
