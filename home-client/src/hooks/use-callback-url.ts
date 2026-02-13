'use client';

import { usePathname, useSearchParams } from 'next/navigation';

export const useCallbackUrl = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  if (!pathname) {
    return '/';
  }

  return queryString ? `${pathname}?${queryString}` : pathname;
};

