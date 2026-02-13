'use client';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import { FinalizedProduct } from '@/app/component/module/finalized-product';
import React, { useEffect, useState } from 'react';
import * as _ from 'lodash';
import { Dialog } from '@/app/component/atom/dialog';

type AppointmentSelectedProductsBlockProps = {
  filteredProductsByDate: () => ProductModel[];
};

export function AppointmentSelectedProductsBlock(props: AppointmentSelectedProductsBlockProps) {
  const t = useTranslations('AppointmentFormBlock');
  const { selectedProducts, calenderSelectedDate } = useStore();
  const filtered = props.filteredProductsByDate();
  const total = _.isEmpty(filtered) ? 0 : _.sum(filtered.map((e) => e.amount ?? 0));

  const [visibleDialog, setVisibleDialog] = useState(false);

  useEffect(() => {
    setVisibleDialog(filtered.length !== selectedProducts.length);
  }, [filtered.length, selectedProducts.length]);
  return (
    <div className="relative mx-auto h-full w-[345px] bg-white py-6 lg:w-[800px] lg:p-[30px] lg:py-[40px]">
      <p className="w-full text-sm font-bold text-black lg:text-xl">{`${t('availableProcedures')} (${filtered.length}/${selectedProducts.length})`}</p>
      {selectedProducts.map((product, index) => {
        return (
          <div key={product.id} className="border-b border-gray-20 py-4 last:border-black lg:py-6">
            <FinalizedProduct product={product} targetDate={calenderSelectedDate}></FinalizedProduct>
          </div>
        );
      })}
      <div className="flex justify-between pt-4 lg:pt-6">
        <p className="text-sm text-gray-40 lg:text-base">{t('availableProceduresCount')}</p>
        <p className="text-sm font-bold text-black lg:text-2xl">{`${filtered.length} ${t('itemUnit')}`}</p>
      </div>
      {filtered.length > 0 && (
        <div className="flex justify-between pt-[6px] lg:pt-[13px]">
          <div className="flex gap-x-2">
            <p className="text-sm text-gray-40 lg:text-base">{t('totalEstimatedPayment')}</p>
            <span className="text-sm font-medium text-red-566">{t('vatExcluded')}</span>
          </div>
          <p className="text-sm font-bold text-black lg:text-2xl">{`${total.toLocaleString()} ${t('currencyUnit')}`}</p>
        </div>
      )}
      <Dialog
        visible={visibleDialog}
        display={{
          title: t('excludedProceduresNotice'),
          message: t('excludedProceduresDetail'),
          confirm: t('confirm'),
        }}
        onConfirm={() => setVisibleDialog(false)}
      />
    </div>
  );
}
