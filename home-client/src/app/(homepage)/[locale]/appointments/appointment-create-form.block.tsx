'use client';
import { Divider } from '@/app/component/atom/divider';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect, useRef } from 'react';
import { IdentityVerificationModule } from '@/app/component/module/identity-verification.module';
import { useStore } from '@/app/libs/store';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import * as _ from 'lodash';
import { IsInRange } from '@/app/libs/utils';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { AppointmentsSelectTimeBlock } from '@/app/(homepage)/[locale]/appointments/appointment-select-time.block';
import { AppointmentSelectCalenderBlock } from '@/app/(homepage)/[locale]/appointments/appointment-select-calender.block';
import { AppointmentSelectedProductsBlock } from '@/app/(homepage)/[locale]/appointments/appointment-selected-products.block';
import { AppointmentsAgreementBlock } from '@/app/(homepage)/[locale]/appointments/appointment-agreement.block';
import { useSessionStore } from '@/app/libs/session-store';
import { makeAppointment } from '@/app/libs/action/appointment.actions';
import * as dateFns from 'date-fns';
import { AppointeeInfoBlock } from '@/app/(homepage)/[locale]/appointments/appointee-info.block';

type AppointmentFormBlockProps = {
  hospitalId: string;
};

dayjs.extend(utc);
dayjs.extend(timezone);

export function AppointmentCreateFormBlock(props: AppointmentFormBlockProps) {
  const t = useTranslations('AppointmentFormBlock');
  const lang = useLocale();
  const {
    name,
    email,
    birthDate,
    verification,
    schedule,
    calenderSelectedDate,
    setCalenderSelectedDate,
    calendarSelectedTime,
    selectedProducts,
    isInValidRequestAppointment,
    requestDetails,
  } = useStore();
  const { referralCode, sourceURL, userAgent, referer, ip } = useSessionStore();

  const route = useRouter();
  const nowLoading = useRef(false);

  useEffect(() => {
    if (_.isNil(selectedProducts) || selectedProducts.length === 0) {
      route.push('/cart');
    }
  }, [route, selectedProducts]);

  useEffect(() => {
    const f = async () => {
      setCalenderSelectedDate(dayjs().tz('Asia/Seoul').startOf('day').toDate());
    };
    f();
    return () => {
      setCalenderSelectedDate(undefined);
      nowLoading.current = false;
    };
  }, [setCalenderSelectedDate]);

  const filteredProducts = FilteredProductsByDate();

  const onClickAppointmentHandler = async () => {
    if (nowLoading.current) {
      return;
    }

    const hasInvalidRequest = isInValidRequestAppointment();
    if (hasInvalidRequest) {
      return;
    }

    const canSubmit =
      !_.isEmpty(name) &&
      !_.isNil(name) &&
      !_.isNil(email) &&
      !_.isEmpty(email) &&
      !_.isNil(birthDate) &&
      !_.isEmpty(birthDate) &&
      dateFns.isMatch(birthDate, 'yyyyMMdd') &&
      !_.isNil(schedule) &&
      !_.isNil(verification) &&
      verification.status === 'SUCCESS' &&
      !_.isNil(verification.countryCode) &&
      !_.isNil(verification.mobile) &&
      !_.isNil(calenderSelectedDate) &&
      !_.isNil(calendarSelectedTime);

    if (!canSubmit) {
      return;
    }

    nowLoading.current = true;
    try {
      const result = await makeAppointment({
        languageType: lang,
        hospitalId: props.hospitalId,
        scheduleId: schedule.id,
        scheduleName: schedule.name,
        scheduleTagSubTypes: [],
        name: name,
        countryCode: verification.countryCode,
        mobile: verification.mobile,
        email: email,
        birthDate: dayjs(birthDate).format('YYYY-MM-DD'),
        date: dayjs(calenderSelectedDate).tz('Asia/Seoul').format('YYYY-MM-DD'),
        time: calendarSelectedTime,
        productIds: filteredProducts.map((product) => product.id),
        requestDetails: requestDetails,
        referralCode: referralCode,
        sourceURL: sourceURL,
        userAgent: userAgent,
        referer: referer,
        ip: ip,
        host: typeof window !== 'undefined' ? window.location.host : undefined,
      });
      route.push(`/appointments/${result.appointmentId}/completed`);
    } catch (e) {
      alert(t('reservationFull'));
    } finally {
      nowLoading.current = false;
    }
  };

  return (
    <div className="relative w-full pb-6 lg:bg-gray-10 lg:pb-[60px]">
      <p className="w-full pb-5 pt-[24px] text-center text-base font-bold text-black lg:pb-10 lg:pt-[60px] lg:text-2xl">{t('bookAppointment')}</p>
      <AppointmentSelectCalenderBlock />
      {filteredProducts.length === 0 ? undefined : (
        <>
          <Divider />
          <AppointmentsSelectTimeBlock />
        </>
      )}
      <Divider />
      <AppointmentSelectedProductsBlock filteredProductsByDate={FilteredProductsByDate} />
      {filteredProducts.length === 0 ? (
        <BrowseOtherProducts />
      ) : (
        <>
          <Divider />
          <AppointmentsAgreementBlock />
          <Divider />
          <AppointeeInfoBlock />
          <Divider />
          <div className="relative mx-auto h-full w-[345px] bg-white py-6 lg:w-[800px] lg:px-[30px] lg:pb-[40px] lg:pt-[30px]">
            <IdentityVerificationModule />
          </div>
          <div className="relative mx-auto h-full w-[345px] bg-white lg:w-[800px] lg:px-[30px] lg:pb-[30px]">
            <TextButton color="black" className="!w-full" onClick={onClickAppointmentHandler} disabled={nowLoading.current}>
              {t('complete')}
            </TextButton>
          </div>
        </>
      )}
    </div>
  );
}

function BrowseOtherProducts() {
  const t = useTranslations('AppointmentFormBlock');
  const route = useRouter();
  const onClick = () => {
    route.push('/categories');
  };
  return (
    <>
      <Divider />
      <div className="relative mx-auto h-full w-[345px] bg-white pt-6 lg:w-[800px] lg:px-[30px] lg:pb-[30px] lg:pt-10">
        <TextButton color="black" className="!w-full" onClick={onClick}>
          {t('browseProcedures')}
        </TextButton>
      </div>
    </>
  );
}

export function FilteredProductsByDate() {
  const calenderSelectedDate = useStore((state) => state.calenderSelectedDate);
  const selectedProducts = useStore((state) => state.selectedProducts);
  if (_.isNil(calenderSelectedDate)) {
    return selectedProducts;
  }

  const returnTarget: ProductModel[] = [];
  for (const product of selectedProducts) {
    if (!product.isEventActive) {
      returnTarget.push(product);
      continue;
    }
    if (_.isNil(product.eventEndAt) || IsInRange(calenderSelectedDate, dayjs(product.eventStartAt).toDate(), dayjs(product.eventEndAt).toDate())) {
      returnTarget.push(product);
    }
  }
  return returnTarget;
}
