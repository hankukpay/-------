'use server';
import { API_BASE_URL } from '@/app/libs/constants';

// 팝업 리다이렉트를 가져오는 함수
export async function getPopupRedirects(): Promise<PopupRedirectModel[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/v1/home/popup-redirects`, {
      cache: 'no-store',
    });
    
    if (!response.ok) {
      console.error('Failed to fetch popup redirects');
      return [];
    }
    
    const data = await response.json();
    return data.popupRedirects;
  } catch (error) {
    console.error('Error fetching popup redirects:', error);
    return [];
  }
}
