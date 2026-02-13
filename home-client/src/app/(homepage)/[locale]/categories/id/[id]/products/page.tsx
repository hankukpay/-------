import { notFound, permanentRedirect } from 'next/navigation';
import { getSubCategory } from '@/app/libs/action/sub-category.actions';

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) {
    notFound();
  }
  const subCategory = await getSubCategory(numericId);
  if (subCategory?.code) {
    permanentRedirect(`/${locale}/categories/code/${subCategory.code}/products`);
  }
  notFound();
}
