import { buildLandingPath } from '@/utilities/landing-pages';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { revalidatePath, revalidateTag } from 'next/cache';
import { LandingPage } from '@/payload-types';

export const revalidateLanding: CollectionAfterChangeHook<LandingPage> = ({ doc, previousDoc, req: { payload, context } }) => {
  if (context.disableRevalidate) {
    return doc;
  }

  const currentPath = doc._status === 'published' ? buildLandingPath(doc.slug ?? '') : null;
  const oldPath =
    previousDoc._status === 'published' && (doc._status !== 'published' || doc.slug !== previousDoc.slug)
      ? buildLandingPath(previousDoc.slug ?? '')
      : null;

  if (currentPath) {
    payload.logger.info(`Revalidating landing page at path: ${currentPath}`);
    revalidatePath(currentPath);
    revalidateTag('landing-pages');
  }

  if (oldPath) {
    payload.logger.info(`Revalidating old landing page at path: ${oldPath}`);
    revalidatePath(oldPath);
    revalidateTag('landing-pages');
  }

  return doc;
};

export const revalidateLandingDelete: CollectionAfterDeleteHook<LandingPage> = ({ doc, req: { context } }) => {
  if (context.disableRevalidate) {
    return doc;
  }

  const path = buildLandingPath(doc.slug ?? '');
  if (path) {
    revalidatePath(path);
    revalidateTag('landing-pages');
  }

  return doc;
};
