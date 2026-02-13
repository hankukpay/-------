import { buildLandingPath } from '@/utilities/landing-pages';
import { CollectionSlug, PayloadRequest } from 'payload';

const collectionPathBuilders: Partial<Record<CollectionSlug, (slug: string, locale?: string) => string | null>> = {
  posts: (slug, locale) => `${locale ? `/${locale}` : ''}/posts/${slug}`,
  pages: (slug, locale) => `${locale ? `/${locale}` : ''}/${slug}`,
  'landing-pages': (slug) => buildLandingPath(slug),
  'top-banners': (_slug, locale) => `${locale ? `/${locale}` : '/'}`,
};

type Props = {
  collection: keyof typeof collectionPathBuilders;
  slug: string;
  locale: string | undefined;
  req: PayloadRequest;
};

export const generatePreviewPath = ({ collection, slug, locale }: Props) => {
  const buildPath = collectionPathBuilders[collection];
  const path = buildPath?.(slug, locale) ?? '';
  const encodedParams = new URLSearchParams({
    slug,
    collection,
    path,
    previewSecret: process.env.PREVIEW_SECRET || '',
  });

  return `/api/preview?${encodedParams.toString()}`;
};
