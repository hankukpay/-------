'use client';
import { TextButton } from '@/app/component/atom/button';
import { FinalizedProduct } from '@/app/component/module/finalized-product';
import { Dialog } from '@/app/component/atom/dialog';
import React, { useEffect, useState } from 'react';
import { ConfirmToast } from '@/app/component/module/toast/confirm.toast';
import { useRouter } from '@/i18n/routing';
import { Divider } from '@/app/component/atom/divider';
import { useStore } from '@/app/libs/store';
import dayjs from 'dayjs';
import * as dateFns from 'date-fns';
import { useTranslations } from 'next-intl';
import { getUpcomingAppointments } from '@/app/libs/action/appointment.actions';
import { UserInfoModule } from '@/app/component/module/user-info.module';
import * as _ from 'lodash';

export function UpcomingAppointmentsBlock() {
  const { upcomingAppointments, setUpcomingAppointments } = useStore();
  useEffect(() => {
    const f = async () => {
      const upcomingAppointments = await getUpcomingAppointments();
      setUpcomingAppointments(upcomingAppointments);
    };
    f();
    return () => {
      setUpcomingAppointments([]);
    };
  }, [setUpcomingAppointments]);
  return _.isEmpty(upcomingAppointments) ? (
    <EmptyUpcomingAppointmentsBlock />
  ) : (
    <>
      <UserInfoModule latest={upcomingAppointments[0]} count={upcomingAppointments.length} />
      <Divider className="h-[10px] lg:h-[40px]" />
      {upcomingAppointments.map((appointment) => {
        return <UpcomingAppointmentItemModule key={appointment.appointmentId} appointment={appointment} />;
      })}
    </>
  );
}

function EmptyUpcomingAppointmentsBlock() {
  const t = useTranslations('EmptyUpcomingAppointmentsBlock');
  const route = useRouter();
  return (
    <div className="relative mx-auto min-h-[calc(100vh-402px)] bg-white pt-[68px] lg:min-h-[278px] lg:max-w-[810px]">
      <div className="absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2 bg-white">
        <p className="text-center text-base font-bold lg:text-2xl">{t('noUpcomingAppointments')}</p>
        <div className="mx-auto max-w-[130px] pt-[30px] lg:max-w-[160px] lg:pt-[40px]">
          <TextButton color="black" className="h-[38px] w-full lg:h-12" onClick={() => route.push('/events')}>
            {t('goToEvents')}
          </TextButton>
        </div>
      </div>
    </div>
  );
}

function UpcomingAppointmentItemModule(props: { appointment: AppointmentModel }) {
  const t = useTranslations('UpcomingAppointment');
  const appointment = props.appointment;
  const totalAmount = appointment.products.reduce((acc, product) => {
    return acc + (product.amount ?? 0);
  }, 0);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const { removeUpcomingAppointmentsById, filterUpcomingAppointmentsById } = useStore();
  const router = useRouter();
  const [toastUpdateFailedVisible, setToastUpdateFailedVisible] = useState(false);
  const handleCancel = async () => {
    const result = await removeUpcomingAppointmentsById(appointment.appointmentId);
    if (result) {
      setDialogVisible(false);
      setToastVisible(true);
      filterUpcomingAppointmentsById(appointment.appointmentId);
    } else {
      setToastUpdateFailedVisible(true);
      setDialogVisible(false);
    }
  };

  const time = dateFns.parse(appointment.time, 'HH:mm', new Date());
  const title = `${appointment.date} ${dateFns.format(time, 'a')} ${dateFns.format(time, 'hh:mm')}`;
  return (
    <div className="mx-auto bg-white p-6 lg:max-w-[860px] lg:p-[60px]">
      <div className="flex items-center justify-between">
        <div className="text-xl/[24px] font-bold lg:text-2xl">{title}</div>
        <TextButton
          outline
          className="h-[32px] lg:h-12"
          onClick={() => {
            router.push(`/appointments/appointment-id/${appointment.appointmentId}`);
          }}
        >
          {t('rescheduleAppointment')}
        </TextButton>
      </div>
      {appointment.products.map((product) => {
        return (
          <div key={product.id} className="border-b border-gray-20 py-4 last:border-black lg:py-6">
            <FinalizedProduct product={product} targetDate={dayjs(appointment.date).toDate()}></FinalizedProduct>
          </div>
        );
      })}
      <div className="flex justify-between pt-4 lg:pt-6">
        <p className="text-sm text-gray-40 lg:text-base">{t('availableServices')}</p>
        <p className="text-sm font-bold text-black lg:text-2xl">{`${appointment.products.length} ${t('itemUnit')}`}</p>
      </div>
      {appointment.products.length > 0 && (
        <div className="flex justify-between pt-[6px] lg:pt-[13px]">
          <div className="flex gap-x-2">
            <p className="text-sm text-gray-40 lg:text-base">{t('totalEstimatedPayment')}</p>
            <span className="text-sm font-medium text-red-566">{t('vatExcluded')}</span>
          </div>
          <p className="text-sm font-bold text-black lg:text-2xl">{`${totalAmount.toLocaleString()} ${t('currencyUnit')}`}</p>
        </div>
      )}
      <div className="pt-4 lg:pt-[60px]">
        <TextButton color="black" className="h-[38px] w-full lg:h-12" onClick={() => setDialogVisible(true)}>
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
        <ConfirmToast message={t('appointmentCancelled')} visible={toastVisible} onClose={() => setToastVisible(false)}></ConfirmToast>
        <ConfirmToast message={t('appointmentEditedFailed')} visible={toastUpdateFailedVisible} onClose={() => setToastUpdateFailedVisible(false)}></ConfirmToast>
      </div>
    </div>
  );
}
