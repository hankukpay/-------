import React from 'react';
import payloadConfig from '@payload-config';
import { notFound } from 'next/navigation';
import { PostHeader } from '@/components/posts/post-header';
import { RelatedPosts } from '@/components/posts/related-posts';
import { routing } from '@/i18n/routing';
import RichText from '@/components/RichText';
import { getPayload } from 'payload';
import { extractMedia, getImageUrl } from '@/utilities/media-utils';
import { formatDate } from '@/utilities/date-utils';
import { ensurePopulated } from '@/utilities/relation-helpers';
import { draftMode } from 'next/headers';
import { LivePreviewListener } from '@/components/LivePreviewListener';
import type { Media } from '@/payload-types';
import { parseWrittenLocales } from '@/utilities/parseWrittenLocales';

export default async function Page(props: { params: Promise<{ locale: string; slug: string }> }) {
  const { isEnabled: draft } = await draftMode();
  const { locale, slug } = await props.params;
  const payload = await getPayload({ config: payloadConfig });

  const result = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    where: {
      and: [
        { slug: { equals: slug } },
        { title: { exists: true } },
        { title: { not_equals: '' } },
        { content: { exists: true } },
        ...(!draft ? [{ _status: { equals: 'published' } }] : []),
      ],
    },
    depth: 2,
    limit: 1,
    locale: locale as any,
  });

  const post = result.docs.at(0);
  if (!post) return notFound();
  const isDraft = post._status === 'draft';

  const heroMedia = extractMedia(post?.heroImage || post?.meta?.image);
  const heroUrl = heroMedia.url;
  const heroPos = heroMedia.pos;
  const categoryTitle = ensurePopulated(post.categories?.at(0))?.title;

  const related =
    post.relatedPosts
      ?.map((p) => ensurePopulated(p))
      .filter((p) => p !== undefined)
      .filter((p) => parseWrittenLocales(p.writtenLocales)?.includes(locale) ?? false)
      .map((p) => {
        const m = extractMedia(p.heroImage || p.meta?.image);
        return {
          title: p.title,
          href: p.slug ? `/posts/${p.slug}` : '#',
          date: formatDate(p.publishedAt),
          category: ensurePopulated(p.categories?.at(0))?.title,
          imageUrl: m.url,
          imagePosition: m.pos,
        };
      }) ?? [];

  return (
    <>
      {draft && <LivePreviewListener />}

      <header className="py-5 lg:py-10">
        <div className="mx-auto max-w-[960px] px-6">
          <PostHeader
            title={post.title}
            date={formatDate(post.publishedAt)}
            category={categoryTitle}
            imageUrl={heroUrl}
            imagePosition={heroPos}
            isDraft={isDraft}
          />
        </div>
      </header>
      <section className="mx-auto max-w-[960px] px-6">
        <RichText data={post.content as any} enableGutter={false} enableProse />
      </section>
      <section className="py-10 lg:py-[60px]">
        <div className="mx-auto max-w-[960px] px-6">
          <RelatedPosts items={related} />
        </div>
      </section>
    </>
  );
}

export async function generateMetadata(props: { params: Promise<{ locale: string; slug: string }> }) {
  const { isEnabled: draft } = await draftMode();
  const { locale, slug } = await props.params;
  const payload = await getPayload({ config: payloadConfig });

  const result = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    where: {
      and: [
        { slug: { equals: slug } },
        { title: { exists: true } },
        { title: { not_equals: '' } },
        { content: { exists: true } },
        ...(!draft ? [{ _status: { equals: 'published' } }] : []),
      ],
    },
    depth: 1,
    limit: 1,
    locale: 'all',
  });
  const post = result.docs?.at(0);
  if (!post) return {};

  const metaTitle = post.meta?.title as unknown as Record<string, string>;
  const title = post.title as unknown as Record<string, string>;
  const content = post.content as unknown as Record<string, any>;
  const metaDescription = post.meta?.description as unknown as Record<string, string>;
  const metaImage = post.meta?.image as unknown as Record<string,  number | Media | null>;
  const heroImage = post?.heroImage as unknown as Record<string, number | Media | null>;

  const defaultOg = 'https://assets.seyeclinic.com/og-image.png';
  const ogTitle = metaTitle[locale] || title[locale];
  const ogDescription = metaDescription[locale];
  const ogUrl = getImageUrl(metaImage[locale] || heroImage[locale], 'og') ?? defaultOg;
  const canonical = `/${locale}/posts/${slug}`;
  const languages = routing.locales
    .filter((lc) => title[lc] && content[lc])
    .map((lc) => [lc, `/${lc}/posts/${slug}`]) as Array<[string, string]>;
  const englishEntry = languages.find(([lc]) => lc === 'en');
  const languageEntries = englishEntry ? [...languages, ['x-default', englishEntry[1]]] : languages;
  const languageMap = Object.fromEntries(languageEntries);

  return {
    title: ogTitle,
    description: ogDescription,
    alternates: {
      canonical,
      languages: languageMap,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
  } as const;
}
