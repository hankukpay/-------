'use client';
import { Checkbox } from '@/app/component/atom/checkbox';
import { Badge } from '@/app/component/atom/badge';
import { Text } from '@/app/component/atom/text';
import { TextButton } from '@/app/component/atom/button';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';
import { useLocalStore } from '@/app/libs/local-store';
import { remain } from '@/app/libs/utils';
import { useLocale, useTranslations } from 'next-intl';

type CartProductProps = {
  product: ProductModel;
};

export function CartProduct(props: CartProductProps) {
  const t = useTranslations('TextAmount');
  const t2 = useTranslations('HotDealBlock');
  const cartProductsTranslation = useTranslations('CartProductItem');
  const t3 = useTranslations('CartProductItem');
  const lang = useLocale();
  const removeCartProduct = useLocalStore((state) => state.removeCartProduct);
  const selectedProducts = useStore((state) => state.selectedProducts);
  const removeSelectedProduct = useStore((state) => state.removeSelectedProduct);
  const addSelectedProduct = useStore((state) => state.addSelectedProduct);

  const product = props.product;
  const selectedIds = selectedProducts.map((p) => p.id);
  const translation = product.translations.find((t) => t.languageType === lang);
  return translation ? (
    <div className="border-b border-gray-20 py-4 last:border-0 lg:py-6">
      <div className="flex min-h-[172px] w-[345px] flex-col justify-between lg:min-h-[198px] lg:w-[739px]">
        <div>
          <div className="flex items-start justify-between">
            <div className="flex gap-x-2.5">
              <Checkbox
                checked={_.includes(selectedIds, product.id)}
                onChange={(checked) => {
                  checked ? addSelectedProduct(product) : removeSelectedProduct(product);
                }}
              />
              {product.isEventActive ? (
                <div className="flex select-none gap-x-2">
                  <Badge>EVENT</Badge>
                  {!_.isNil(product.eventEndAt) && (
                    <div className="text-sm font-bold text-orange-550 lg:text-base">{`D-${remain(product.eventEndAt)}`}</div>
                  )}
                </div>
              ) : undefined}
            </div>
            <TextButton
              outline={true}
              onClick={() => {
                removeCartProduct(product);
              }}
            >
              {cartProductsTranslation('remove')}
            </TextButton>
          </div>
          <Text type="title" value={translation.name} className="line-clamp-2 pt-3 !text-left lg:text-xl" />
          <p className="whitespace-pre-wrap break-words pt-2 text-left text-xs text-gray-40 lg:text-sm">{translation.description}</p>
	        </div>
	        <div className="bottom-0 left-0 flex flex-col pt-2">
	          <div className="flex items-center gap-1">
	            <span className="text-sm font-bold text-gray-50 lg:text-base">{t2('vatExcluded')}</span>
	            {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
	              <p className="text-sm font-medium text-gray-30 line-through lg:text-base">{`${product.originAmount.toLocaleString()}`}</p>
	            )}
	          </div>
	          {product.code?.startsWith('XX') ? (
            <span className="py-1 text-2xl font-bold text-black">{product.code === 'XX00001' ? t3('postVisitCostNotice') : t3('paymentCompleted')}</span>
          ) : (
            <div className="flex items-center gap-1">
              {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
                <span className="text-base font-bold text-orange-550 lg:text-xl">
                  {Math.round(((product.originAmount - product.amount!) / product.originAmount) * 100)}%
                </span>
              )}
              <p className="text-base font-bold lg:text-2xl">{product.amount ? `${product.amount.toLocaleString()} ${t('currencyUnit')}` : t('consultationNotice')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  ) : undefined;
}
