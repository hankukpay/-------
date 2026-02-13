'use client';
import { AppointmentSelectCalenderBlock } from '@/app/(homepage)/[locale]/appointments/appointment-select-calender.block';
import { Divider } from '@/app/component/atom/divider';
import { AppointmentsSelectTimeBlock } from '@/app/(homepage)/[locale]/appointments/appointment-select-time.block';
import { AppointmentSelectedProductsBlock } from '@/app/(homepage)/[locale]/appointments/appointment-selected-products.block';
import { FilteredProductsByDate } from '@/app/(homepage)/[locale]/appointments/appointment-create-form.block';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '@/app/libs/store';
import { Dialog } from '@/app/component/atom/dialog';
import { ConfirmToast } from '@/app/component/module/toast/confirm.toast';
import { useRouter } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { Textarea } from '@/app/component/atom/textarea';
import * as dateFns from 'date-fns';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

type AppointmentEditFormProps = {
  target: AppointmentModel;
};

export function AppointmentEditForm(props: AppointmentEditFormProps) {
  const target = props.target;
  const t = useTranslations('AppointmentEditForm');
  const lang = useLocale();
  const nowLoading = useRef(false);
  const router = useRouter();
  const {
    removeUpcomingAppointmentsById,
    updateUpcomingAppointment,
    calenderSelectedDate,
    setCalenderSelectedDate,
    calendarSelectedTime,
    setCalendarSelectedTime,
    requestDetails,
    setRequestDetails,
    setSelectedProducts,
    setSelectedAppointment
  } = useStore();

  const [dialogVisible, setDialogVisible] = useState(false);
  const [toastUpdateVisible, setToastUpdateVisible] = useState(false);
  const [toastUpdateFailedVisible, setToastUpdateFailedVisible] = useState(false);
  const [toastCancelVisible, setToastCancelVisible] = useState(false);

  useEffect(() => {
    setCalenderSelectedDate(dayjs.tz(target.date, 'YYYY-MM-DD', 'Asia/Seoul').toDate());
    setCalendarSelectedTime(target.time);
    setRequestDetails(target.requestDetails);
    setSelectedProducts(target.products);
    setSelectedAppointment(target);
    return () => {
      setCalenderSelectedDate(undefined);
      setCalendarSelectedTime(undefined);
      setRequestDetails(undefined);
      nowLoading.current = false;
    };
  }, [setCalenderSelectedDate, setCalendarSelectedTime, setRequestDetails, setSelectedAppointment, setSelectedProducts, target]);

  const filteredProducts = FilteredProductsByDate();

  const handleCancel = async () => {
    const result = await removeUpcomingAppointmentsById(target.appointmentId);
    if (result) {
      setDialogVisible(false);
      setToastCancelVisible(true);
      router.push('/appointments/upcoming');
    } else {
      setToastUpdateFailedVisible(true);
      setDialogVisible(false);
    }
  };

  const handleUpdate = async () => {
    if (nowLoading.current) {
      return;
    }
    if (filteredProducts.length < 1) {
      return;
    }
    nowLoading.current = true;
    const result = await updateUpcomingAppointment(target, {
      languageType: lang,
      appointmentId: target.appointmentId,
      date: calenderSelectedDate ? dayjs(calenderSelectedDate).tz('Asia/Seoul').format('YYYY-MM-DD') : target.date,
      time: calendarSelectedTime ?? target.time,
      products: filteredProducts,
      requestDetails: requestDetails ?? target.requestDetails,
      host: typeof window !== 'undefined' ? window.location.host : undefined,
    });
    if (result) {
      setToastUpdateVisible(true);
      router.push('/appointments/upcoming');
    } else {
      setToastUpdateFailedVisible(true);
      nowLoading.current = false;
      return;
    }
  };

  const time = dateFns.parse(target.time, 'HH:mm', new Date());
  const title = `${target.date} ${dateFns.format(time, 'a')} ${dateFns.format(time, 'hh:mm')}`;
  return (
    <>
      <AppointmentSelectCalenderBlock className="!pb-6 !pt-5" />
      <Divider />
      <AppointmentsSelectTimeBlock />
      <Divider />
      <AppointmentSelectedProductsBlock filteredProductsByDate={FilteredProductsByDate} />
      <Divider />
      <AdditionalRequestsBlock />
      <div className="mx-auto w-[345px] bg-white pb-6 lg:w-[800px] lg:px-[30px]">
        <div className="flex">
          <TextButton color="black" className="h-12 w-full" onClick={handleUpdate} disabled={filteredProducts.length < 1}>
            {t('editAppointment')}
          </TextButton>
          <ConfirmToast message={t('appointmentEdited')} visible={toastUpdateVisible} onClose={() => setToastUpdateVisible(false)}></ConfirmToast>
          <ConfirmToast message={t('appointmentEditedFailed')} visible={toastUpdateFailedVisible} onClose={() => setToastUpdateFailedVisible(false)}></ConfirmToast>
        </div>
        <div className="flex pt-2.5">
          <TextButton color="white" className="h-12 w-full border" onClick={() => setDialogVisible(true)}>
            {t('cancelAppointment')}
          </TextButton>
          <Dialog
            visible={dialogVisible}
            display={{
              title: t('cancelAppointment'),
              message: `${title} ${t('confirmCancellation')}`,
              dismiss: t('keepAppointment'),
              confirm: t('cancelAppointment'),
            }}
            onClose={() => setDialogVisible(false)}
            onConfirm={handleCancel}
          />
          <ConfirmToast message={t('appointmentCancelled')} visible={toastCancelVisible} onClose={() => setToastCancelVisible(false)}></ConfirmToast>
        </div>
      </div>
    </>
  );
}

function AdditionalRequestsBlock() {
  const t = useTranslations('AppointmentFormBlock');
  const requestDetails = useStore((state) => state.requestDetails);
  const setRequestDetails = useStore((state) => state.setRequestDetails);
  return (
    <div className="relative mx-auto h-full w-[345px] bg-white py-6 lg:w-[800px] lg:px-[30px] lg:py-[40px]">
      <div className="flex w-full items-center gap-x-2 self-start lg:gap-x-2.5">
        <p className="text-sm font-bold text-black lg:text-xl">{t('requestDetails')}</p>
      </div>
      <div className="w-full pt-4 lg:pt-6">
        <Textarea
          className="h-[96px] border px-4 py-3"
          resizable={false}
          maxLength={100}
          value={requestDetails ?? ''}
          onChange={(e) => {
            setRequestDetails(e.target.value ?? '');
          }}
        />
      </div>
    </div>
  );
}
