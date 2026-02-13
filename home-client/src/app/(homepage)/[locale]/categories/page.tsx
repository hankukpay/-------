import React from 'react';
import type { Metadata } from 'next';
import { SearchProductInputBlock } from '@/app/(homepage)/[locale]/categories/search-product-input.block';
import { SubCategoriesBlock } from '@/app/(homepage)/[locale]/categories/sub-categories.block';
import { MainCategoriesBlock } from '@/app/(homepage)/[locale]/categories/main-categories.block';
import { getMainCategories } from '@/app/libs/action/main-category.actions';
import { getSubCategoriesByMainCategoryId } from '@/app/libs/action/sub-category.actions';
import { buildCanonicalURL, buildLanguageAlternates } from '@/utilities/metadata';

type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const canonicalPath = `/${locale}/categories`;
  return {
    alternates: {
      canonical: buildCanonicalURL(canonicalPath),
      languages: buildLanguageAlternates((lang) => `/${lang}/categories`),
    },
    openGraph: {
      url: buildCanonicalURL(canonicalPath),
    }
  };
}

export default async function Page() {
  const mainCategories = await getMainCategories();
  const initialMainCategoryId = getInitialMainCategoryId(mainCategories);
  const initialSubCategories = initialMainCategoryId
    ? await getSubCategoriesByMainCategoryId(initialMainCategoryId)
    : undefined;

  return (
    <div>
      <SearchProductInputBlock />
      <MainCategoriesBlock categories={mainCategories} initialMainCategoryId={initialMainCategoryId} />
      <SubCategoriesBlock
        mainCategories={mainCategories}
        initialMainCategoryId={initialMainCategoryId}
        initialSubCategories={initialSubCategories}
      />
    </div>
  );
}

function getInitialMainCategoryId(mainCategories: MainCategoryModel[]) {
  if (mainCategories.length === 0) {
    return undefined;
  }
  return mainCategories[1]?.id ?? mainCategories[0].id;
}
