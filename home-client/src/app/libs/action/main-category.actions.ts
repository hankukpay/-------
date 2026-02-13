'use server';
import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';

export async function getMainCategories(): Promise<MainCategoryModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/main-categories`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get main categories)');
  }
  return await response.json();
}
