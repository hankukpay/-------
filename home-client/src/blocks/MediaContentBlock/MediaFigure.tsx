'use client';

import Image from 'next/image';
import { type CSSProperties, type JSX } from 'react';
import { Link } from '@/i18n/routing';
import ArrowRightCircleIcon from '@/assets/icons/ic-arrow-right-circle.svg';
import { cn } from '@/utilities/cn';
import { getImageUrl } from '@/utilities/media-utils';
import type { Media } from '@/payload-types';
import { SignInModalTrigger } from '@/components/auth/sign-in-modal-trigger';

import type { BoxStyle, LayoutMode, MediaFigureLabels, MediaItem } from './types';
import {
  DEFAULT_BORDER_RADIUS,
  DEFAULT_BORDER_WIDTH,
  boxShadowClassMap,
  boxVariantClassMap,
  clampBorderWidth,
  clampPercentage,
  clampRadius,
  getAspectRatioValue,
  getLinkHref,
  objectFitClassMap,
  sanitizeColor,
  sanitizeText,
} from './utils';

type FigureStyle = CSSProperties & {
  '--media-figure-width'?: string;
  '--media-figure-width-md'?: string;
};

type Props = {
  item: MediaItem;
  layoutMode: LayoutMode;
  boxStyle?: BoxStyle | null;
  isAuthenticated: boolean;
  labels: MediaFigureLabels;
};

export const MediaFigure = ({ item, layoutMode, boxStyle, isAuthenticated, labels }: Props) => {
  const media = getMediaDoc(item.image);
  const url = getImageUrl(media);
  const objectFit = item.objectFit ?? 'cover';
  const aspectRatio = getAspectRatioValue(item.aspectRatio, media);
  const width = layoutMode === 'flex' ? clampPercentage(item.width) : undefined;
  const widthDesktop = layoutMode === 'flex' ? clampPercentage(item.widthMd ?? item.width) : undefined;
  const figureStyle: FigureStyle = {};

  if (!url) {
    return null;
  }

  if (layoutMode === 'flex') {
    if (typeof width === 'number') {
      figureStyle['--media-figure-width'] = `${width}%`;
    }
    if (typeof widthDesktop === 'number') {
      figureStyle['--media-figure-width-md'] = `${widthDesktop}%`;
    }
  }

  const variant = boxStyle?.variant ?? 'plain';
  const shadow = boxStyle?.shadow ?? 'none';
  const borderRadius = clampRadius(boxStyle?.borderRadius) ?? DEFAULT_BORDER_RADIUS;
  const borderColor = sanitizeColor(boxStyle?.borderColor);
  const borderWidth = clampBorderWidth(boxStyle?.borderWidth) ?? (variant === 'outline' ? DEFAULT_BORDER_WIDTH : undefined);

  const wrapperStyle: CSSProperties = {};
  if (aspectRatio) {
    wrapperStyle.aspectRatio = aspectRatio;
  }

  wrapperStyle.borderRadius = `${borderRadius}px`;
  if (borderColor) {
    wrapperStyle.borderColor = borderColor;
  }
  if (variant === 'outline' && typeof borderWidth === 'number') {
    wrapperStyle.borderWidth = `${borderWidth}px`;
  }

  const interaction = item.interaction ?? 'none';
  const isLinkInteraction = interaction === 'link';
  const requiresLogin = interaction === 'login';
  const link = isLinkInteraction ? item.link ?? null : null;
  const href = isLinkInteraction ? getLinkHref(link) : null;
  const ctaLabel = sanitizeText(link?.label) ?? labels.viewDetails;
  const loginLabel = labels.loginToView;
  const shouldBlur = requiresLogin && !isAuthenticated;
  const isLinkable = Boolean(isLinkInteraction && href);
  const showCTAOverlay = Boolean(isLinkable || shouldBlur);
  const overlayLabel = shouldBlur ? loginLabel : ctaLabel;
  const interactiveClassName = cn(
    'group block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500',
    showCTAOverlay && 'cursor-pointer',
  );

  const wrapperClassName = cn(
    'relative w-full overflow-hidden transition-all duration-200',
    boxVariantClassMap[variant],
    boxShadowClassMap[shadow],
    showCTAOverlay && 'group-hover:shadow-xl group-hover:-translate-y-0.5',
  );

  const imageClassName = cn(
    'transition duration-200 ease-out',
    shouldBlur && 'scale-[1.01] blur-sm opacity-60',
  );

  const renderMedia = () => (
    <div className={wrapperClassName} style={wrapperStyle}>
      {aspectRatio ? (
        <Image
          src={url}
          alt={media?.alt ?? labels.mediaAlt}
          fill
          sizes="(max-width: 768px) 100vw, 768px"
          className={cn('h-full w-full', objectFitClassMap[objectFit], imageClassName)}
        />
      ) : (
        <Image
          src={url}
          alt={media?.alt ?? labels.mediaAlt}
          width={media?.width ?? 1600}
          height={media?.height ?? 900}
          sizes="(max-width: 768px) 100vw, 768px"
          className={cn('h-auto w-full', objectFitClassMap[objectFit], imageClassName)}
        />
      )}
      {showCTAOverlay && (
        <div
          className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-black/90 px-4 py-2 text-sm font-semibold text-white shadow-xl ring-1 ring-white/40 transition duration-200 group-hover:bg-black"
          style={{ borderRadius: `${Math.max(borderRadius - 4, 0)}px` }}
        >
          <span>{overlayLabel}</span>
          <ArrowRightCircleIcon className="size-[20px]" />
        </div>
      )}
    </div>
  );

  let interactiveElement: JSX.Element;
  if (isLinkable) {
    interactiveElement = (
      <Link
        href={href ?? '#'}
        className={interactiveClassName}
        aria-label={ctaLabel}
        target={link?.newTab ? '_blank' : undefined}
        rel={link?.newTab ? 'noopener' : undefined}
      >
        {renderMedia()}
      </Link>
    );
  } else if (shouldBlur) {
    interactiveElement = (
      <SignInModalTrigger className={interactiveClassName} ariaLabel={labels.openSignInMenu}>
        {renderMedia()}
      </SignInModalTrigger>
    );
  } else {
    interactiveElement = <div className={interactiveClassName}>{renderMedia()}</div>;
  }

  return (
    <figure
      className={cn(
        'w-full',
        layoutMode === 'flex' &&
          'basis-[var(--media-figure-width)] max-w-[var(--media-figure-width)] md:basis-[var(--media-figure-width-md,var(--media-figure-width))] md:max-w-[var(--media-figure-width-md,var(--media-figure-width))]',
      )}
      style={figureStyle}
    >
      {interactiveElement}
    </figure>
  );
};

const getMediaDoc = (image: MediaItem['image']): Media | null => {
  if (!image) return null;
  if (typeof image === 'object') return image as Media;
  return null;
};
