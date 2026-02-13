import React from 'react';
import { CartItemListBlock, CartItemSyncBlock } from '@/app/(homepage)/[locale]/cart/cart-item-list.block';

export default async function Page() {
  return (
    <>
      <CartItemSyncBlock />
      <CartItemListBlock />
    </>
  );
}
