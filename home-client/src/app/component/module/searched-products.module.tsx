'use client';
import React from 'react';
import { Product } from '@/app/component/module/product';
import { notFound } from 'next/navigation';

type SearchedProductsBlockProps = {
  products: ProductModel[];
};

export function SearchedProductsModule(props: SearchedProductsBlockProps) {
  const products = props.products;
  if (!products || products.length === 0) {
    notFound();
  }
  return (
    <div className="mx-auto grid place-items-center gap-y-5 pb-[80px]">
      {products.map((product, index) => {
        return <Product key={index} product={product}></Product>;
      })}
    </div>
  );
}
