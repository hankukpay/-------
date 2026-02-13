import { cn } from '@/utilities/cn';
import type { Media } from '@/payload-types';
import type {
  BoxShadow,
  BoxVariant,
  FlexAlign,
  FlexDirection,
  FlexJustify,
  FlexWrap,
  Layout,
  MediaItemLink,
  MediaItemReference,
  ObjectFit,
} from './types';

const justifyClassMap: Record<FlexJustify, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

const alignClassMap: Record<FlexAlign, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

const directionClassMap: Record<FlexDirection, string> = {
  row: 'flex-row',
  column: 'flex-col',
};

const wrapClassMap: Record<FlexWrap, string> = {
  wrap: 'flex-wrap',
  nowrap: 'flex-nowrap',
};

const directionDesktopClassMap: Record<FlexDirection, string> = {
  row: 'md:flex-row',
  column: 'md:flex-col',
};

const justifyDesktopClassMap: Record<FlexJustify, string> = {
  start: 'md:justify-start',
  center: 'md:justify-center',
  end: 'md:justify-end',
  between: 'md:justify-between',
  around: 'md:justify-around',
};

const alignDesktopClassMap: Record<FlexAlign, string> = {
  start: 'md:items-start',
  center: 'md:items-center',
  end: 'md:items-end',
  stretch: 'md:items-stretch',
};

const wrapDesktopClassMap: Record<FlexWrap, string> = {
  wrap: 'md:flex-wrap',
  nowrap: 'md:flex-nowrap',
};

export const objectFitClassMap: Record<ObjectFit, string> = {
  cover: 'object-cover',
  contain: 'object-contain',
};

export const boxVariantClassMap: Record<BoxVariant, string> = {
  outline: 'border',
  plain: 'border-none',
};

export const boxShadowClassMap: Record<BoxShadow, string> = {
  none: '',
  sm: 'shadow',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

export const DEFAULT_BORDER_RADIUS = 24;
export const DEFAULT_BORDER_WIDTH = 4;

export const getResponsiveClasses = <T extends string>(
  mobileClass: string,
  mobileKey: T,
  desktopKey: T | undefined,
  desktopClassMap: Record<T, string>,
) => {
  if (!desktopKey || desktopKey === mobileKey) {
    return [mobileClass];
  }
  const desktopClass = desktopClassMap[desktopKey];
  if (!desktopClass) {
    return [mobileClass];
  }
  return [mobileClass, desktopClass];
};

export const buildFlexContainerClasses = ({
  flex,
  className,
}: {
  flex?: Layout['flex'];
  className?: string;
}) => {
  const gaplessFlex = flex ?? {};
  const direction = gaplessFlex.direction ?? 'row';
  const directionDesktop = gaplessFlex.directionMd ?? direction;
  const justify = gaplessFlex.justify ?? 'center';
  const justifyDesktop = gaplessFlex.justifyMd ?? justify;
  const align = gaplessFlex.align ?? 'center';
  const alignDesktop = gaplessFlex.alignMd ?? align;
  const wrap = gaplessFlex.wrap ?? 'nowrap';
  const wrapDesktop = gaplessFlex.wrapMd ?? wrap;

  return cn(
    'not-prose flex',
    ...getResponsiveClasses(directionClassMap[direction], direction, directionDesktop, directionDesktopClassMap),
    ...getResponsiveClasses(justifyClassMap[justify], justify, justifyDesktop, justifyDesktopClassMap),
    ...getResponsiveClasses(alignClassMap[align], align, alignDesktop, alignDesktopClassMap),
    ...getResponsiveClasses(wrapClassMap[wrap], wrap, wrapDesktop, wrapDesktopClassMap),
    className,
  );
};

export const clampPercentage = (value?: number | null) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
  return Math.min(100, Math.max(0, value));
};

export const clampRadius = (value?: number | null) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
  return Math.min(64, Math.max(0, value));
};

export const clampBorderWidth = (value?: number | null) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return undefined;
  return Math.min(64, Math.max(0, value));
};

export const getAspectRatioValue = (ratio?: string | null, media?: Media | null) => {
  if (ratio && ratio !== 'auto') {
    if (ratio.includes(':')) {
      const [w, h] = ratio.split(':').map(Number);
      if (!Number.isNaN(w) && !Number.isNaN(h) && h !== 0) {
        return `${w} / ${h}`;
      }
    }
    return ratio;
  }

  if (media?.width && media?.height) {
    return `${media.width} / ${media.height}`;
  }

  return undefined;
};

export const sanitizeColor = (value?: string | null) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

export const sanitizeText = (value?: string | null) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

export const getLinkHref = (link?: MediaItemLink | null) => {
  if (!link) return null;
  if (link.type === 'reference') {
    return getReferenceHref(link.reference);
  }
  if (link.type === 'custom') {
    return formatCustomHref(link.url);
  }
  return null;
};

export const getReferenceHref = (reference: MediaItemReference | null | undefined) => {
  if (!reference?.value || typeof reference.value !== 'object') return null;
  const slugValue = 'slug' in reference.value ? reference.value.slug : null;
  const slug = sanitizeText(typeof slugValue === 'string' ? slugValue : null);
  if (!slug) return null;
  return reference.relationTo === 'posts' ? `/posts/${slug}` : `/${slug}`;
};

export const formatCustomHref = (href?: string | null) => {
  const value = sanitizeText(href);
  if (!value) return null;
  if (value.startsWith('http://')) {
    return `https://${value.slice(7)}`;
  }
  if (value.startsWith('https://') || value.startsWith('/')) {
    return value;
  }
  return `https://${value}`;
};
