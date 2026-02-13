'use server';
import { API_BASE_URL, IsSuccess } from '@/app/libs/constants';
import { revalidatePath } from 'next/cache';
import { redirect } from '@/i18n/routing';
import { getLocale } from 'next-intl/server';

export async function getProductsByEventId(eventId: number): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/event-id/${eventId}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get products by event');
  }
  return await response.json();
}

export async function getProductsByEventCode(eventCode: string): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/event-code/${eventCode}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get products by event');
  }
  return await response.json();
}

export async function getProductsBySubCategoryId(subCategoryId: number): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/sub-category-id/${subCategoryId}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get products by sub category');
  }
  return await response.json();
}

export async function getProductsBySubCategoryCode(subCategoryCode: string): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/sub-category-code/${subCategoryCode}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get products by sub category');
  }
  return await response.json();
}

export async function searchProducts(searchWord: string, lang: string): Promise<ProductModel[]> {
  const data = encodeURIComponent(searchWord);
  const url = new URL(`${API_BASE_URL}/v1/home/products/search?word=${data}&language=${lang}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to search products');
  }
  return await response.json();
}

export async function getHotDealProducts(): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/hot-deal`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get hot deal products');
  }
  return await response.json();
}

export async function getProductsByIds(ids: number[]) {
  const url = new URL(`${API_BASE_URL}/v1/home/products/ids?ids=${ids.join(',')}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    throw new Error('Failed to get products by ids');
  }
  return await response.json();
}

export async function getProductsByCodes(codes: string[]): Promise<ProductModel[]> {
  const url = new URL(`${API_BASE_URL}/v1/home/products/codes?codes=${codes.join(',')}`);
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application.json',
    },
    cache: 'no-store',
  });
  if (!IsSuccess(response.status)) {
    return [];
  }
  return await response.json();
}
