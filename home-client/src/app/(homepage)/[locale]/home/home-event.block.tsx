'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { HomeEvent } from '@/app/component/module/home-event';
import React from 'react';
import { useTranslations } from 'next-intl';

type HomeEventBlockProps = {
  events: EventModel[];
};

export function HomeEventBlock(props: HomeEventBlockProps) {
  const t = useTranslations('HomeEventBlock');
  const events = props.events;
  return (
    <div className="hidden py-20 lg:block">
      <AdaptiveBox>
        <div className="flex w-full flex-col items-start px-[100px]">
          <p className="text-left text-2xl font-bold text-black">{t('eventTitle')}</p>
          <p className="pt-2 text-left text-base text-gray-40">{t('eventDescription')}</p>
          <div className="custom-scrollbar-light w-full gap-5 overflow-x-auto py-10">
            <div className="flex gap-5">
              {events.map((event, index) => {
                return <HomeEvent key={index} event={event}></HomeEvent>;
              })}
            </div>
          </div>
        </div>
      </AdaptiveBox>
    </div>
  );
}
