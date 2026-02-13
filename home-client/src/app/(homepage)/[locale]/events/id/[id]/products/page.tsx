import React from 'react';
import { EventProductsBlock } from '@/app/(homepage)/[locale]/events/event-products.block';
import { getEvent } from '@/app/libs/action/event.actions';
import { getProductsByEventId } from '@/app/libs/action/product.actions';

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = parseInt(params.id);
  const [event, products] = await Promise.all([getEvent(id), getProductsByEventId(id)]);
  return (
    <>
      <EventProductsBlock event={event} products={products} />
    </>
  );
}
