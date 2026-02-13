'use client';
import { Toast } from '@/app/component/atom/toast';
import { Link } from '@/i18n/routing';
import React from 'react';
import { TouchTarget } from '@/app/component/atom/button';
import { useTranslations } from 'next-intl';

type CartToastProps = {
  visible: boolean;
  onClose: () => void;
};

export function CartToast(props: CartToastProps) {
  const t = useTranslations('CartToast');
  return (
    <Toast visible={props.visible} onClose={props.onClose}>
      <div className="relative mx-auto flex max-h-[46px] items-center justify-between gap-x-2 bg-black px-6 py-3 lg:max-h-[64px] lg:gap-x-4 lg:px-8 lg:py-5">
        <p className="min-w-0 flex-1 truncate text-sm font-bold text-white lg:text-base">{t('addedProcedure')}</p>
        <Link href="/cart" className="shrink-0 cursor-pointer whitespace-nowrap">
          <TouchTarget>
            <p className="text-sm text-orange-550 lg:text-base">{t('goToCart')}</p>
          </TouchTarget>
        </Link>
      </div>
    </Toast>
  );
}
