import React from 'react';
import { PostsHero } from '@/components/posts/posts-hero';
import { PostsGrid } from '@/components/posts/posts-grid';
import { Pagination } from '@/components/posts/pagination';
import payloadConfig from '@payload-config';
import { getPayload } from 'payload';
import { extractMedia } from '@/utilities/media-utils';
import { formatDate } from '@/utilities/date-utils';
import { ensurePopulated } from '@/utilities/relation-helpers';
import { PostCardProps } from '@/components/posts/post-card';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { buildCanonicalURL, buildLanguageAlternates } from '@/utilities/metadata';

export default async function Page(props: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { isEnabled: draft } = await draftMode();
  const { locale } = await props.params;
  const searchParams = (await props.searchParams) || {};
  const currentPage = Math.max(1, parseInt((Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page) as string) || 1);
  const LIMIT = 6 + 1; // 1 featured + 6 grid (even)
  const payload = await getPayload({ config: payloadConfig });
  const t = await getTranslations('PostsPage');

  const result = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    where: {
      and: [
        { slug: { exists: true } },
        { slug: { not_equals: '' } },
        { title: { exists: true } },
        { title: { not_equals: '' } },
        { content: { exists: true } },
        ...(!draft ? [{ _status: { equals: 'published' } }] : []),
      ],
    },
    limit: LIMIT,
    depth: 1,
    sort: '-publishedAt',
    locale: locale as any,
    page: currentPage,
  });

  if (result.totalDocs === 0) {
    notFound();
  }

  const docs = result.docs;
  const posts: PostCardProps[] = docs.map((p) => {
    const media = extractMedia(p.heroImage || p.meta?.image);
    const isDraft = p._status === 'draft';
    return {
      title: p.title,
      href: p.slug ? `/posts/${p.slug}` : '#',
      date: formatDate(p.publishedAt),
      category: ensurePopulated(p.categories?.[0])?.title,
      imageUrl: media.url,
      imagePosition: media.pos,
      isDraft,
    };
  });

  const [first, ...rest] = posts;
  const featured = first
    ? {
        title: first.title,
        description: undefined,
        date: first.date,
        category: first.category,
        href: first.href,
        imageUrl: first.imageUrl,
        imagePosition: first.imagePosition,
        isDraft: first.isDraft,
      }
    : undefined;

  return (
    <div className="mx-auto max-w-screen-xl px-6 lg:px-[100px]">
      <section className="py-[60px] lg:py-[100px]">
        <PostsHero title={t('heroTitle')} featured={featured} />
      </section>
      <section className="pb-16 pt-[20px] lg:pt-[100px]">
        <PostsGrid posts={rest.length ? rest : posts} />
      </section>
      <div className="mx-auto max-w-[960px]">
        <Pagination current={result.page ?? currentPage} total={result.totalPages || 1} basePath="/posts" searchParams={searchParams} />
      </div>
      <div className="h-16" />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const canonicalPath = `/${locale}/posts`;
  return {
    alternates: {
      canonical: buildCanonicalURL(canonicalPath),
      languages: buildLanguageAlternates((lang) => `/${lang}/posts`),
    },
    openGraph: {
      url: buildCanonicalURL(canonicalPath),
    }
  };
}
