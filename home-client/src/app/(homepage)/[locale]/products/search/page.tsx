import { SearchProductInputBlock } from '@/app/(homepage)/[locale]/categories/search-product-input.block';
import React from 'react';
import { SearchedProductsBlock } from '@/app/(homepage)/[locale]/products/searched-products.block';
import payloadConfig from '@payload-config';
import { getPayload } from 'payload';
import { SubCategoryRelatedPost } from '@/components/posts/sub-category-related-post';
import type { Post, Search as SearchDoc } from '@/payload-types';
import { searchProducts } from '@/app/libs/action/product.actions';

type PageProps = {
  params: Promise<{
    locale: string;
  }>;
  searchParams: Promise<{
    word?: string;
  }>;
};

function isPost(value: SearchDoc['doc']['value']): value is Post {
  return typeof value === 'object' && value !== null;
}

async function getRelatedPosts(word: string, locale: string): Promise<Post[]> {
  const trimmed = word.trim();

  if (!trimmed) {
    return [];
  }

  const payload = await getPayload({ config: payloadConfig });
  const wildcard = `%${trimmed}%`;
  const { docs } = await payload.find({
    collection: 'search',
    where: {
      or: [
        { title: { like: wildcard } },
        { description: { like: wildcard } },
      ],
    },
    depth: 2,
    limit: 2,
    sort: ['-publishedAt'],
    locale: locale as any,
  });

  return docs
    .map((doc) => {
      const value = doc.doc?.value;
      if (isPost(value)) {
        return value;
      }
      return undefined;
    })
    .filter((post): post is Post => Boolean(post));
}

export default async function Page(props: PageProps) {
  const [params, searchParams] = await Promise.all([props.params, props.searchParams]);
  const searchWord = decodeURIComponent(searchParams.word ?? '');
  const relatedPosts = await getRelatedPosts(searchWord, params.locale);
  const products = searchWord ? await searchProducts(searchWord, params.locale) : [];

  return (
    <div>
      <SearchProductInputBlock />
      {relatedPosts.length > 0 && (
        <div className="pt-[20px] lg:pt-[40px]">
          <div className="flex flex-col gap-[20px]">
            {relatedPosts.map((post) => (
              <SubCategoryRelatedPost key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}
      <SearchedProductsBlock word={searchWord} products={products} />
    </div>
  );
}
