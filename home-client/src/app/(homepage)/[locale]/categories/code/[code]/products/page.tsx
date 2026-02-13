import { cache } from 'react';
import type { Metadata } from 'next';
import { SearchedProductsModule } from '@/app/component/module/searched-products.module';
import { SubCategoryDetailBlock } from '@/app/(homepage)/[locale]/categories/sub-category-detail.block';
import { getSubCategoryByCode } from '@/app/libs/action/sub-category.actions';
import { getProductsBySubCategoryCode } from '@/app/libs/action/product.actions';
import { getTranslations } from 'next-intl/server';
import { buildCanonicalURL, buildLanguageAlternates } from '@/utilities/metadata';
import { draftMode } from 'next/headers';
import payloadConfig from '@payload-config';
import { getPayload } from 'payload';
import { Post } from '@/payload-types';
import { getImageUrl } from '@/utilities/media-utils';
import { SubCategoryRelatedPost } from '@/components/posts/sub-category-related-post';

type PageProps = {
  params: Promise<{
    locale: string;
    code: string;
  }>;
};

const getLatestRelatedPosts = cache(async (code: string, locale: string, draft: boolean): Promise<Post[]> => {
  const payload = await getPayload({ config: payloadConfig });

  const result = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    where: {
      and: [
        { 'relatedProductCategories.slug': { contains: code } },
        { title: { exists: true } },
        { title: { not_equals: '' } },
        { content: { exists: true } },
        ...(!draft ? [{ _status: { equals: 'published' } }] : []),
      ],
    },
    sort: ['-publishedAt'],
    depth: 1,
    limit: 2,
    locale: locale as any,
  });

  return result.docs;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { isEnabled: draft } = await draftMode();
  const { locale, code } = await params;
  const productsPageTranslations = await getTranslations({ locale, namespace: 'ProductsPage' });
  const canonicalPath = `/${locale}/categories/code/${code}/products`;
  const subCategory = await getSubCategoryByCode(code);
  const translate = subCategory.translations.find((t) => t.languageType === locale);
  const relatedPosts = await getLatestRelatedPosts(code, locale, draft);
  const post = relatedPosts.at(0);

  const ogTitle = translate?.name ? productsPageTranslations('metadataTitle', { name: translate.name }) : undefined;
  const ogDescription = translate?.description ?? undefined;
  const metaImage = post?.meta?.image;
  const heroImage = post?.heroImage;
  const defaultOg = 'https://assets.seyeclinic.com/og-image.png';
  const ogUrl = getImageUrl(metaImage || heroImage, 'og') ?? defaultOg;
  const metaTitle = post?.meta?.title;
  const postTitle = post?.title;
  const imageAlt = metaTitle ?? postTitle ?? undefined;

  return {
    title: ogTitle,
    description: ogDescription,
    alternates: {
      canonical: buildCanonicalURL(canonicalPath),
      languages: buildLanguageAlternates((lang) => `/${lang}/categories/code/${code}/products`),
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: buildCanonicalURL(canonicalPath),
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { isEnabled: draft } = await draftMode();
  const { locale, code } = await params;
  const t = await getTranslations('ProductsPage');
  const [subCategory, products] = await Promise.all([getSubCategoryByCode(code), getProductsBySubCategoryCode(code)]);
  const count = products.length;
  const relatedPosts = await getLatestRelatedPosts(code, locale, draft);

  return (
    <div>
      <SubCategoryDetailBlock subCategory={subCategory} />
      {relatedPosts.length > 0 && (
        <div className="pt-[20px] lg:pt-[40px]">
          <div className="flex flex-col gap-[20px]">
            {relatedPosts.map((post) => (
              <SubCategoryRelatedPost key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}
      <div className="w-full pb-[20px] pt-[24px] lg:py-[40px]">
        <p className="text-center text-base font-bold text-black lg:text-2xl">{t('productCount', { count })}</p>
      </div>
      <SearchedProductsModule products={products} />
    </div>
  );
}
