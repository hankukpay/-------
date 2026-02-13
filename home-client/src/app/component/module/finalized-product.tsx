'use client';

import { Text } from '@/app/component/atom/text';
import { Badge } from '@/app/component/atom/badge';
import { IsInRange } from '@/app/libs/utils';
import dayjs from 'dayjs';
import { useLocale, useTranslations } from 'next-intl';
import * as _ from 'lodash';

type FinalizedProductProps = {
  product: ProductModel;
  targetDate: Date | undefined;
};

export function FinalizedProduct(props: FinalizedProductProps) {
  const lang = useLocale();
  const t = useTranslations('CartItemListBlock');
  const t2 = useTranslations('HotDealBlock');
  const t3 = useTranslations('CartProductItem');
  const textAmountTranslation = useTranslations('TextAmount');
  const { product, targetDate } = props;
  const translation = product.translations.find((t) => t.languageType === lang);
  const isInEventRangeByProduct = IsInEventRangeByProduct({ product, targetDate });

  const getBadgeClassName = () => (isInEventRangeByProduct === 'NOT_IN_RANGE' ? '!bg-gray-20' : '');
  const getProductClassName = () => {
    if (!product.isEventActive) {
      return 'line-clamp-1 break-words text-left text-base font-bold text-black';
    }
    const nameClass =
      isInEventRangeByProduct === 'NOT_IN_RANGE'
        ? 'line-clamp-1 break-words text-left text-base font-bold text-gray-20 line-through'
        : 'line-clamp-1 break-words text-left text-base font-bold text-black';
    return nameClass;
  };
  const getAmountClassName = () => {
    if (!product.isEventActive) {
      return 'text-sm font-bold text-black lg:text-xl';
    }
    const amountClass =
      isInEventRangeByProduct === 'NOT_IN_RANGE' ? 'text-sm font-bold text-gray-20 lg:text-xl' : 'text-sm font-bold text-black lg:text-xl';
    return amountClass;
  };

  return translation ? (
    <div className="min-h-[82px] lg:min-h-[88px]">
      <div className="flex items-start gap-2">
        {product.isEventActive ? <Badge className={getBadgeClassName()}>EVENT</Badge> : undefined}
        {<Text value={translation.name} className={getProductClassName()} />}
      </div>
	      <Text value={translation.description} className="whitespace-pre-wrap break-words pt-1.5 text-left text-xs text-gray-40 lg:text-sm" />
	      <div className="flex items-center justify-between pt-2.5">
	        <div className="flex flex-col">
	          <div className="flex items-center gap-1">
	            <span className="text-xs font-bold text-gray-50 lg:text-base">{t2('vatExcluded')}</span>
	            {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
	              <p className="text-xs font-medium text-gray-30 line-through lg:text-base">{`${product.originAmount.toLocaleString()}`}</p>
	            )}
	          </div>
	          {product.code?.startsWith('XX') ? (
            <span className="py-1 text-2xl font-bold text-black">{product.code === 'XX00001' ? t3('postVisitCostNotice') : t3('paymentCompleted')}</span>
          ) : (
            <div className="flex items-end gap-1">
              {product.originAmount !== undefined && product.originAmount !== null && product.originAmount > product.amount! && (
                <span className="text-sm font-bold text-orange-550 lg:text-xl">
                  {Math.round(((product.originAmount - product.amount!) / product.originAmount) * 100)}%
                </span>
              )}
              <p className={getAmountClassName()}>
                {product.amount ? `${product.amount.toLocaleString()} ${t('currencyUnit')}` : textAmountTranslation('consultationNotice')}
              </p>
            </div>
          )}
        </div>
        {product.isEventActive
          ? (isInEventRangeByProduct === 'IN_RANGE' && (
              <p className="text-sm text-gray-40">{`~${dayjs(product.eventEndAt).format('YY/MM/DD')}`}</p>
            )) ||
            (isInEventRangeByProduct === 'NOT_IN_RANGE' && <p className="text-sm text-red-566">{t('noEventPeriod')}</p>) ||
            (isInEventRangeByProduct === 'MISSING_DATE' && (
              <p className="text-sm text-gray-40">{`~${dayjs(product.eventEndAt).format('YY/MM/DD')}`}</p>
            ))
          : undefined}
      </div>
    </div>
  ) : undefined;
}

type IsInEventRangeByProductProps = {
  product: ProductModel;
  targetDate: Date | undefined;
};

type IsInEventRangeByProductResult = 'IN_RANGE' | 'NOT_IN_RANGE' | 'MISSING_DATE';

function IsInEventRangeByProduct(props: IsInEventRangeByProductProps): IsInEventRangeByProductResult {
  const selectedDate = props.targetDate;
  const product = props.product;
  if (_.isNil(selectedDate)) {
    return 'MISSING_DATE';
  }

  return _.isNil(product.eventEndAt) ||
    IsInRange(selectedDate, product.eventStartAt ? dayjs(product.eventStartAt).toDate() : dayjs().toDate(), dayjs(product.eventEndAt).toDate())
    ? 'IN_RANGE'
    : 'NOT_IN_RANGE';
}
