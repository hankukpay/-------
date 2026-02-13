'use client';
import { useRouter } from '@/i18n/routing';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect, useRef } from 'react';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';
import { useLocalStore } from '@/app/libs/local-store';
import { useTranslations } from 'next-intl';

export function AppointmentCompletedBlock() {
  const t = useTranslations('AppointmentCompleted');
  const name = useStore((state) => state.name);
  const setName = useStore((state) => state.setName);
  const email = useStore((state) => state.email);
  const setEmail = useStore((state) => state.setEmail);
  const initAppointment = useStore((state) => state.initAppointment);
  const cartProducts = useLocalStore((state) => state.cartProducts);
  const clearCartProducts = useLocalStore((state) => state.clearCartProducts);
  const route = useRouter();

  const currentName = useRef(name);
  const currentEmail = useRef(email);
  useEffect(() => {
    if (!_.isEmpty(cartProducts)) {
      clearCartProducts();
    }
    initAppointment();
  }, [cartProducts, clearCartProducts, initAppointment]);

  const onClickHandler = () => {
    route.push('/');
    setName(undefined);
    setEmail(undefined);
  };

  return (
    <div className="relative mx-auto w-[345px] px-6 pb-6 pt-[40px] lg:w-[800px] lg:bg-white">
      <div className="w-full">
        <p className="text-center text-2xl font-bold">{`${currentName.current ?? ''} ${t('appointmentCompletedMessage01')}`}</p>
        <p className="text-center text-2xl font-bold">{t('appointmentCompletedMessage02')}</p>
      </div>
      <div className="grid w-full grid-cols-1 pt-3 lg:flex">
        <p className="hidden w-full text-center text-base text-gray-50 lg:block">{`${t('emailSentConfirmation01')}${t('emailSentConfirmation02')}`}</p>
        <p className="block text-center text-base text-gray-50 lg:hidden lg:text-right">{t('emailSentConfirmation01')}</p>
        <p className="block text-center text-base text-gray-50 lg:hidden lg:text-left">{t('emailSentConfirmation02')}</p>
      </div>
      <div className="w-full pt-8">
        <p className="bg-gray-10 py-4 text-center text-base text-gray-50">{currentEmail.current ?? ''}</p>
      </div>
      <div className="w-full pt-8">
        <TextButton color="black" className="w-full" onClick={onClickHandler}>
          {t('goToHome')}
        </TextButton>
      </div>
    </div>
  );
}
