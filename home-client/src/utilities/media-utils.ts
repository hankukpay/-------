import type { Media } from '@/payload-types';

export function extractMedia(media?: number | Media | null): { url?: string; pos?: string } {
  if (!media || typeof media === 'number') {
    return { url: undefined, pos: undefined };
  }
  return { url: getImageUrl(media), pos: getObjectPosition(media) };
}

export function getImageUrl(media?: number | Media | null, size?: keyof NonNullable<Media['sizes']>): string | undefined {
  if (!media || typeof media === 'number') {
    return undefined;
  }
  if (size) {
    return media?.sizes?.[size]?.url ?? media?.url ?? undefined;
  }
  return media.url ?? undefined;
}

function getObjectPosition(media: Media): string | undefined {
  const x = typeof media.focalX === 'number' ? media.focalX : undefined;
  const y = typeof media.focalY === 'number' ? media.focalY : undefined;
  if (x == null || y == null) return undefined;
  // Payload focalX/Y are 0..1 ratios
  const px = Math.max(0, Math.min(1, x)) * 100;
  const py = Math.max(0, Math.min(1, y)) * 100;
  return `${x}% ${y}%`;
}

