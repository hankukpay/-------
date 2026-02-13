'use client';

import clsx from 'clsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { useLocale } from 'next-intl';

type EventNavigationChipsProps = {
  events: EventModel[];
  currentEventCode: string;
};

function getEventLabel(event: EventModel, locale: string) {
  const translation = event.translations.find((t) => t.languageType === locale);
  return translation?.name?.trim() ? translation.name : null;
}

export function EventNavigationChips({ events, currentEventCode }: EventNavigationChipsProps) {
  const locale = useLocale();
  const activeChipRef = useRef<HTMLAnchorElement | null>(null);
  const [topOffset, setTopOffset] = useState(0);

  const uniqueSortedEvents = useMemo(() => {
    const byCode = new Map<string, EventModel>();
    for (const event of events) {
      if (!byCode.has(event.code)) {
        byCode.set(event.code, event);
      }
    }
    return Array.from(byCode.values()).sort((a, b) => a.seq - b.seq);
  }, [events]);

  useEffect(() => {
    const header = document.getElementById('site-header');
    if (!header) {
      return;
    }

    const updateOffset = () => {
      const height = header.getBoundingClientRect().height;
      setTopOffset(Math.floor(height));
    };

    updateOffset();
    window.addEventListener('resize', updateOffset);

    const resizeObserver = new ResizeObserver(updateOffset);
    resizeObserver.observe(header);

    return () => {
      window.removeEventListener('resize', updateOffset);
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const animationFrameId = window.requestAnimationFrame(() => {
      activeChipRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [currentEventCode]);

  const displayEvents = useMemo(() => {
    return uniqueSortedEvents
      .map((event) => {
        const label = getEventLabel(event, locale);
        return label ? { event, label } : null;
      })
      .filter((value): value is { event: EventModel; label: string } => value !== null);
  }, [locale, uniqueSortedEvents]);

  if (displayEvents.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Events" style={{ top: topOffset }} className="sticky z-30 border-b border-gray-10 bg-white">
      <div className="w-full overflow-x-auto scrollbar-hide">
        <div className="mx-auto flex w-max gap-2 px-6 py-3 lg:px-[100px] xl:px-[calc((100vw-1600px)/2+100px)]">
          {displayEvents.map(({ event, label }) => {
            const isActive = event.code === currentEventCode;
            return (
              <Link
                key={event.code}
                href={`/events/code/${event.code}/products`}
                aria-current={isActive ? 'page' : undefined}
                ref={isActive ? activeChipRef : undefined}
                className={clsx(
                  'max-w-[220px] shrink-0 truncate rounded-full border px-3 py-1 text-xs font-semibold',
                  isActive ? 'border-orange-550 bg-orange-550 text-white' : 'border-gray-20 bg-gray-10 text-gray-60 hover:bg-gray-20',
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
