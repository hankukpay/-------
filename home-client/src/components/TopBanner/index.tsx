'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

import { Link as IntlLink } from '@/i18n/routing';
import { cn } from '@/utilities/cn';

export type TopBannerItem = {
  id: string;
  text: string;
  backgroundColor: string;
  textColor: string;
  linkUrl?: string | null;
  openInNewTab?: boolean;
};

type TopBannerProps = {
  items: TopBannerItem[];
  intervalMs?: number;
};

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQueryList = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mediaQueryList.matches);

    onChange();
    mediaQueryList.addEventListener('change', onChange);
    return () => mediaQueryList.removeEventListener('change', onChange);
  }, []);

  return prefersReducedMotion;
}

function isInternalHref(href: string) {
  return href.startsWith('/');
}

export function TopBanner({ items, intervalMs = 5000 }: TopBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const transitionTimeoutRef = useRef<number | null>(null);

  const normalizedItems = useMemo(() => {
    return items
      .map((item) => ({
        ...item,
        text: item.text?.trim() ?? '',
        linkUrl: item.linkUrl?.trim() || null,
      }))
      .filter((item) => Boolean(item.text));
  }, [items]);

  useEffect(() => {
    setActiveIndex((prev) => {
      if (normalizedItems.length === 0) return 0;
      return Math.min(prev, normalizedItems.length - 1);
    });
  }, [normalizedItems.length]);

  useEffect(() => {
    if (normalizedItems.length <= 1) return;
    if (prefersReducedMotion) return;
    if (paused) return;

    const intervalId = window.setInterval(() => {
      setIsTransitioning(true);
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }

      transitionTimeoutRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % normalizedItems.length);
        setIsTransitioning(false);
      }, 250);
    }, intervalMs);

    return () => {
      window.clearInterval(intervalId);
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [intervalMs, normalizedItems.length, paused, prefersReducedMotion]);

  const activeItem = normalizedItems.at(activeIndex);
  if (!activeItem) return null;

  const wrapperProps = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };

  const className = cn(
    'block w-full select-none',
    'transition-[opacity,transform] duration-300 ease-out',
    isTransitioning ? 'opacity-0 -translate-y-1' : 'opacity-100 translate-y-0',
  );

  const style: React.CSSProperties = {
    backgroundColor: activeItem.backgroundColor,
    color: activeItem.textColor,
  };

  const inner = (
    <div className="flex h-10 w-full items-center justify-center px-[24px] lg:px-[100px]">
      <div className="w-full max-w-screen-xl truncate text-center text-xs font-medium">{activeItem.text}</div>
    </div>
  );

  if (!activeItem.linkUrl) {
    return (
      <div {...wrapperProps} className={className} style={style}>
        {inner}
      </div>
    );
  }

  const isExternal = !isInternalHref(activeItem.linkUrl);
  const target = activeItem.openInNewTab ? '_blank' : undefined;
  const rel = activeItem.openInNewTab ? 'noreferrer noopener' : undefined;

  if (isExternal) {
    return (
      <a {...wrapperProps} className={className} style={style} href={activeItem.linkUrl} target={target} rel={rel}>
        {inner}
      </a>
    );
  }

  return (
    <IntlLink {...wrapperProps} className={className} style={style} href={activeItem.linkUrl} target={target} rel={rel}>
      {inner}
    </IntlLink>
  );
}
