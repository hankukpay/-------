'use client';
import React, { useEffect } from 'react';
import { CartProduct } from '@/app/component/module/cart-product';
import { Checkbox } from '@/app/component/atom/checkbox';
import { TextButton } from '@/app/component/atom/button';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';
import { useLocalStore } from '@/app/libs/local-store';
import { Link, useRouter } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';

export function CartItemListBlock() {
  const t = useTranslations('CartItemListBlock');
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const setSelectedProducts = useStore((state) => state.setSelectedProducts);
  useEffect(() => {
    setSelectedProducts([]);
  }, [setSelectedProducts]);
  return (
    <div className="relative min-h-[calc(100vh-334px)] w-full bg-white pb-6 lg:min-h-[calc(100vh-182px)] lg:bg-gray-10 lg:pb-[60px]">
      <p className="w-full pb-5 pt-[24px] text-center text-base font-bold text-black lg:pb-10 lg:pt-[60px] lg:text-2xl">{t('cartTitle')}</p>
      {_.isEmpty(cartProducts) ? <CartIsEmpty /> : <CartItemList />}
    </div>
  );
}

export function CartItemSyncBlock() {
  const syncCartProducts = useLocalStore((state) => state.syncCartProducts);
  React.useEffect(() => {
    syncCartProducts();
  }, [syncCartProducts]);
  return undefined;
}

function CartItemList() {
  const t = useTranslations('CartItemListBlock');
  const router = useRouter();
  const lang = useLocale();
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const removeCartProductsByIds = useLocalStore((state) => state.removeCartProductsByIds);
  const selectedProducts = useStore((state) => state.selectedProducts);
  const setSelectedProducts = useStore((state) => state.setSelectedProducts);
  const total = selectedProducts.reduce((accumulator, currentValue) => accumulator + (currentValue.amount ?? 0), 0);
  const onClickAppointmentHandler = () => {
    if (selectedProducts.length === 0) {
      alert(t('selectItemsForReservation'));
      return;
    }
    router.push('/appointments');
  };
  return (
    <div className="relative mx-auto h-full w-[345px] bg-white lg:w-[800px] lg:p-[30px]">
      <div className="flex w-full items-center justify-between border-b border-gray-20 pb-4">
        <div className="flex">
          <Checkbox
            onChange={(checked) => {
              setSelectedProducts(checked ? cartProducts : []);
            }}
          />
          <p className="select-none px-2.5 text-sm font-bold text-black">{`${t('selectAll')}(${selectedProducts.length}/${cartProducts.length})`}</p>
        </div>
        <TextButton
          outline={true}
          onClick={() => {
            removeCartProductsByIds(selectedProducts.map((p) => p.id));
          }}
        >
          {t('deleteSelected')}
        </TextButton>
      </div>
      <div className="grid grid-cols-1 border-b border-black">
        {cartProducts.map((product, index) => {
          return <CartProduct key={index} product={product}></CartProduct>;
        })}
      </div>
      <div className="flex justify-between pt-4 lg:pt-8">
        <p className="text-sm text-gray-40 lg:text-base">{t('selectedItemCount')}</p>
        <p className="text-sm font-bold text-black lg:text-2xl">{`${selectedProducts.length} ${t('itemUnit')}`}</p>
      </div>
      <div className="flex justify-between pb-5 pt-2.5 lg:pb-8">
        <div className="flex gap-x-2">
          <p className="text-sm text-gray-40 lg:text-base">{t('totalPrice')}</p>
          <span className="text-sm font-medium text-red-566">{t('vatExcluded')}</span>
        </div>
        <p className="text-sm font-bold text-black lg:text-2xl">{`${total.toLocaleString()} ${t('currencyUnit')}`}</p>
      </div>
      <div className="bg-gray-10 py-4 pl-10 pr-5">
        <ul className="list-outside list-disc text-base text-gray-50">
          <li>{t('paymentReminder')}</li>
          <li>{t('procedureAdjustmentInfo')}</li>
          {lang === 'ko' && <li>모든 이벤트 상품은 카카오 채널 (ID: 세예의원) 등록 시에만 제공돼요.</li>}
          {lang === 'ja' && (
            <li>お時間の変更やお問い合わせなどは公式ラインでお問い合わせいただければ順次日本語でご対応いたします。</li>
          )}
        </ul>
      </div>
      <div className="flex flex-col space-y-4 pt-8">
        <TextButton color="black" className="!w-full" onClick={() => onClickAppointmentHandler()}>
          {t('reserve')}
        </TextButton>
        <Link href="/categories">
          <TextButton color="white" className="!w-full border">
            {t('addMoreProcedures')}
          </TextButton>
        </Link>
      </div>
    </div>
  );
}

function CartIsEmpty() {
  const t = useTranslations('CartItemListBlock');
  return (
    <div className="relative mx-auto min-h-[362px] max-w-[345px] bg-white lg:min-h-[596px] lg:max-w-[800px]">
      <div className="absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2 bg-white">
        <p className="text-center text-base font-bold text-black lg:text-2xl">{t('emptyCartMessage')}</p>
        <p className="pt-1 text-center text-sm text-gray-40 lg:text-base">{t('addToCartPrompt')}</p>
        <div className="mx-auto grid place-items-center pt-6">
          <TextButton color="black" href="/categories">
            {t('browseProcedures')}
          </TextButton>
        </div>
      </div>
    </div>
  );
}
