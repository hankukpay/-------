import React from 'react';
import { EventProductsBlock } from '@/app/(homepage)/[locale]/events/event-products.block';
import { getEventByCode, getOngoingEvents } from '@/app/libs/action/event.actions';
import { getProductsByEventCode } from '@/app/libs/action/product.actions';
import { EventNavigationChips } from '@/app/(homepage)/[locale]/events/event-navigation-chips';

export default async function Page(props: { params: Promise<{ code: string }> }) {
  const params = await props.params;
  const [event, products, events] = await Promise.all([getEventByCode(params.code), getProductsByEventCode(params.code), getOngoingEvents()]);
  return (
    <div>
      <EventNavigationChips events={[...events, event]} currentEventCode={event.code} />
      <EventProductsBlock event={event} products={products} />
    </div>
  );
}
