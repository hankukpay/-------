'use client';
import React from 'react';
import { Text, TextAmount, TextEvent } from '@/app/component/atom/text';
import * as _ from 'lodash';
import { useLocalStore } from '@/app/libs/local-store';
import { remain } from '@/app/libs/utils';
import { CartToast } from '@/app/component/module/toast/cart.toast';
import { useLocale, useTranslations } from 'next-intl';
import { TextButton } from '@/app/component/atom/button';

type ProductProps = {
  product: ProductModel;
};

export function Product(props: ProductProps) {
  const lang = useLocale();
  const t = useTranslations('HotDealBlock');
  const [visible, setVisible] = React.useState<boolean>(false);
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const setCartProducts = useLocalStore((state) => state.setCartProducts);
  const product = props.product;
  const onClickHandler = () => {
    const arr = _.isEmpty(cartProducts) ? [] : _.clone(cartProducts);
    const isExist = arr.find((x) => x.id === product.id);
    if (_.isNil(isExist)) {
      arr.push(product);
    }
    setCartProducts(arr);
    setVisible(true);
  };
  const translation = product.translations.find((x) => x.languageType === lang);
  return translation ? (
	    <div className="flex w-[345px] flex-col justify-between bg-gray-10 p-4 lg:w-[800px] lg:p-[30px]">
	      {product.isEventActive ? <TextEvent remain={remain(product.eventEndAt) ?? 0} /> : undefined}
	      <Text type="title" value={translation.name} />
	      <Text type="description" value={translation.description} className="mb-2 whitespace-pre-wrap" />
	      <div className="mt-auto flex w-full items-end justify-between lg:bottom-[30px]">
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
        <TextButton color="black" onClick={onClickHandler}>
          {t('addProcedure')}
        </TextButton>
      </div>
      <CartToast visible={visible} onClose={() => setVisible(false)} />
    </div>
  ) : undefined;
}
