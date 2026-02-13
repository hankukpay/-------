import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SearchProductInputBlock } from '@/app/(homepage)/[locale]/categories/search-product-input.block';
import { SubCategoriesBlock } from '@/app/(homepage)/[locale]/categories/sub-categories.block';
import { MainCategoriesBlock } from '@/app/(homepage)/[locale]/categories/main-categories.block';
import { getMainCategories } from '@/app/libs/action/main-category.actions';
import { getSubCategoriesByMainCategoryId } from '@/app/libs/action/sub-category.actions';
import { buildCanonicalURL, buildLanguageAlternates } from '@/utilities/metadata';

type PageProps = {
  params: Promise<{
    locale: string;
    mainCategoryId: string;
  }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, mainCategoryId } = await params;
  const canonicalPath = `/${locale}/categories/${mainCategoryId}`;
  return {
    alternates: {
      canonical: buildCanonicalURL(canonicalPath),
      languages: buildLanguageAlternates((lang) => `/${lang}/categories/${mainCategoryId}`),
    },
    openGraph: {
      url: buildCanonicalURL(canonicalPath),
    }
  };
}

export default async function Page({ params }: PageProps) {
  const { mainCategoryId } = await params;
  const mainCategories = await getMainCategories();
  const selectedCategory = mainCategories.find((category) => String(category.id) === mainCategoryId);
  if (!selectedCategory) {
    notFound();
  }
  const initialMainCategoryId = selectedCategory.id;
  const initialSubCategories = await getSubCategoriesByMainCategoryId(initialMainCategoryId);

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
