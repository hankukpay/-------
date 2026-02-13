'use server';
import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { notFound } from 'next/navigation';

export async function getSubCategoriesByMainCategoryId(mainCategoryId: number): Promise<SubCategoryProductsModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/sub-categories/main-category-id/${mainCategoryId}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get sub categories by main category id');
  }
  return await response.json();
}

export async function getSubCategory(id: number): Promise<SubCategoryModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/sub-categories/id/${id}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    notFound();
  }
  return await response.json();
}

export async function getSubCategoryByCode(code: string): Promise<SubCategoryModel> {
  const url = new URL(`${API_BASE_URL}/v1/home/sub-categories/code/${code}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    notFound();
  }
  return await response.json();
}
