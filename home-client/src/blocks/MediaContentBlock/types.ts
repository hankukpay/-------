import type { MediaContent as MediaContentBlockProps } from '@/payload-types';

export type MediaItem = NonNullable<MediaContentBlockProps['mediaItems']>[number];
export type Layout = NonNullable<MediaContentBlockProps['layout']>;
export type LayoutMode = Layout['mode'];
export type BoxStyle = NonNullable<MediaContentBlockProps['boxStyle']>;
export type BoxVariant = NonNullable<BoxStyle['variant']>;
export type BoxShadow = NonNullable<BoxStyle['shadow']>;
export type MediaItemLink = NonNullable<NonNullable<MediaItem['link']>>;
export type ObjectFit = NonNullable<NonNullable<MediaItem['objectFit']>>;
export type MediaItemReference = NonNullable<MediaItemLink['reference']>;

export type FlexOptions = NonNullable<Layout['flex']>;
export type FlexJustify = NonNullable<FlexOptions['justify']>;
export type FlexAlign = NonNullable<FlexOptions['align']>;
export type FlexDirection = NonNullable<FlexOptions['direction']>;
export type FlexWrap = NonNullable<FlexOptions['wrap']>;

export type MediaFigureLabels = {
  viewDetails: string;
  loginToView: string;
  mediaAlt: string;
  openSignInMenu: string;
};
