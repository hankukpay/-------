'use client';

import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/utilities/cn';
import { useSession } from '@/utilities/auth-client';
import { MediaFigure } from './MediaFigure';
import { buildFlexContainerClasses, clampPercentage } from './utils';
import type { MediaContent as MediaContentBlockProps } from '@/payload-types';
import type { BoxStyle, Layout, MediaFigureLabels, MediaItem } from './types';

type Props = MediaContentBlockProps & {
  className?: string;
};

export const MediaContentBlock = ({ mediaItems, layout, boxStyle, className }: Props) => {
  const sessionQuery = useSession();
  const isAuthenticated = Boolean(sessionQuery?.data?.user);
  const t = useTranslations('MediaContentBlock');
  const labels: MediaFigureLabels = {
    viewDetails: t('viewDetails'),
    loginToView: t('loginToView'),
    mediaAlt: t('mediaAlt'),
    openSignInMenu: t('openSignInMenu'),
  };

  const items = mediaItems?.filter((item) => Boolean(item?.image)) ?? [];
  if (!items.length) return null;

  const mode = layout?.mode ?? 'flex';
  if (mode === 'float') {
    return renderFloatLayout({
      items,
      layout,
      boxStyle,
      className,
      isAuthenticated,
      labels,
    });
  }

  return renderFlexLayout({
    items,
    layout,
    boxStyle,
    className,
    isAuthenticated,
    labels,
  });
};

const renderFlexLayout = ({
  items,
  layout,
  boxStyle,
  isAuthenticated,
  className,
  labels,
}: {
  items: MediaItem[];
  layout?: Layout;
  boxStyle?: BoxStyle | null;
  isAuthenticated: boolean;
  className?: string;
  labels: MediaFigureLabels;
}) => {
  const gap = layout?.gap ?? 16;

  return (
    <div className={buildFlexContainerClasses({ flex: layout?.flex, className })} style={{ gap: `${gap}px` }}>
      {items.map((item, index) => (
        <MediaFigure
          key={item.id ?? `media-${index}`}
          item={item}
          layoutMode="flex"
          boxStyle={boxStyle ?? undefined}
          isAuthenticated={isAuthenticated}
          labels={labels}
        />
      ))}
    </div>
  );
};

const renderFloatLayout = ({
  items,
  layout,
  boxStyle,
  isAuthenticated,
  className,
  labels,
}: {
  items: MediaItem[];
  layout?: Layout;
  boxStyle?: BoxStyle | null;
  isAuthenticated: boolean;
  className?: string;
  labels: MediaFigureLabels;
}) => {
  const float = layout?.float ?? {};
  const position = float.position ?? 'left';
  const stackDirection = float.stackDirection ?? 'column';
  const gap = layout?.gap ?? 16;
  const maxWidth = clampPercentage(float.maxWidth ?? 60);

  const floatStyle: CSSProperties & { '--media-block-max'?: string } = {};
  if (typeof maxWidth === 'number') {
    floatStyle['--media-block-max'] = `${maxWidth}%`;
  }

  return (
    <div
      className={cn(
        'not-prose mb-4 w-full max-w-full md:mb-2 md:max-w-[var(--media-block-max,60%)]',
        'md:float-left md:mr-8',
        position === 'right' && 'md:float-right md:ml-8 md:mr-0',
        className,
      )}
      style={floatStyle}
    >
      <div
        className={cn('flex w-full', stackDirection === 'row' ? 'flex-row' : 'flex-col')}
        style={{ gap: `${gap}px` }}
      >
        {items.map((item, index) => (
          <MediaFigure
            key={item.id ?? `media-float-${index}`}
            item={item}
            layoutMode="float"
            boxStyle={boxStyle ?? undefined}
            isAuthenticated={isAuthenticated}
            labels={labels}
          />
        ))}
      </div>
    </div>
  );
};
