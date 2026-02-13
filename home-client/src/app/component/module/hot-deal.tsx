'use client';
import clsx from 'clsx';
import React from 'react';
import { Text, TextAmount, TextEvent } from '@/app/component/atom/text';
import IconCart from '@/assets/icons/ic-cart.svg';
import { CartToast } from '@/app/component/module/toast/cart.toast';
import { useLocale, useTranslations } from 'next-intl';
import { useLocalStore } from '@/app/libs/local-store';
import * as _ from 'lodash';

type ProductProps = {
  product: ProductModel;
};

const base = [
  'group relative isolate w-[200px] h-[200px] bg-gray-10 p-4 gap-x-2.5 flex-shrink-0',
  'lg:w-[300px] lg:h-[300px] lg:p-[30px] lg:gap-x-[162px] cursor-pointer',
];

export function HotDeal(props: ProductProps) {
  const t = useTranslations('HotDealBlock');
  const lang = useLocale();
  const product = props.product;
  const translation = product.translations.find((x) => x.languageType === lang);
  const [visible, setVisible] = React.useState<boolean>(false);
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const setCartProducts = useLocalStore((state) => state.setCartProducts);
  const onClickHandler = () => {
    const arr = _.isEmpty(cartProducts) ? [] : _.clone(cartProducts);
    const isExist = arr.find((x) => x.id === product.id);
    if (_.isNil(isExist)) {
      arr.push(product);
    }
    setCartProducts(arr);
    setVisible(true);
  };
  return translation ? (
    <div className={clsx(base)} onClick={onClickHandler}>
	      <div className="relative flex size-full flex-col">
	        <TextEvent />
	        <Text className="line-clamp-4 break-words pt-0.5 text-base font-bold lg:line-clamp-3" value={translation.name} />
	        <div className="absolute bottom-0 flex w-full items-end justify-between">
	          <div className="flex flex-col">
	            <div className="flex items-center gap-1">
	              <span className="text-xxs font-bold text-gray-50">{t('vatExcluded')}</span>
	              {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
	                <p className="text-xxs font-medium text-gray-30 line-through">{product.originAmount.toLocaleString()}</p>
	              )}
	            </div>
	            <div className="flex items-end gap-1">
              {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
                <span className="text-sm font-bold text-orange-550">
                  {Math.round(((product.originAmount - product.amount!) / product.originAmount) * 100)}%
                </span>
              )}
              <TextAmount amount={product.amount} isGroup={false} />
            </div>
          </div>
          <div className="flex">
            <IconCart className="fill-black group-hover:fill-orange-550">{t('addProcedure')}</IconCart>
            <CartToast visible={visible} onClose={() => setVisible(false)} />
          </div>
        </div>
      </div>
    </div>
  ) : undefined;
}
