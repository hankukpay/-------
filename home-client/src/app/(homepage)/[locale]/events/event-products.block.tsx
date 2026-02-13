import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { EventDetail } from '@/app/component/module/event';
import { Product } from '@/app/component/module/product';
import { notFound } from 'next/navigation';
import React from 'react';

type EventProductsBlockProps = {
  event: EventModel;
  products: ProductModel[];
};

export function EventProductsBlock(props: EventProductsBlockProps) {
  const event = props.event;
  const products = props.products;
  
  if (!products || products.length === 0) {
    notFound();
  }
  return (
    <>
      <AdaptiveBox className="relative bg-white">
        <div className="mx-auto place-items-center">
          <EventDetail model={event}></EventDetail>
          <div className="flex flex-col gap-y-5 py-5 lg:gap-y-[40px] lg:py-[40px]">
            {products.map((product, index) => {
              return <Product key={index} product={product}></Product>;
            })}
          </div>
        </div>
      </AdaptiveBox>
    </>
  );
}
