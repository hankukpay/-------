'use client';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import React from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { EventListItem } from '@/app/component/module/event';

type EventListBlockProps = {
  events: EventModel[];
};

const eventBannerUrl = 'https://assets.seyeclinic.com/event/event_banner.jpeg';

export function EventListBlock(props: EventListBlockProps) {
  const t = useTranslations('EventListBlock');
  return (
    <>
      <div className="relative">
        <Image src={eventBannerUrl} className="h-30 object-cover lg:h-[250px]" alt="event banner" width={3074} height={4096} />
        <p className="absolute inset-0 z-[1] flex items-center justify-center text-base font-bold text-white lg:text-2xl">{t('limitedTimeEvent')}</p>
      </div>
      <AdaptiveBox className="relative min-h-screen bg-gray-10">
        <div className="mx-auto place-items-center">
          <div className="flex flex-col items-center gap-y-5 py-6 lg:gap-y-[40px] lg:py-[60px]">
            {props.events.map((event, index) => {
              return <EventListItem key={index} model={event}></EventListItem>;
            })}
          </div>
        </div>
      </AdaptiveBox>
    </>
  );
}
