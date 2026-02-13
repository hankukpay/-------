'use client';
import { TextButton } from '@/app/component/atom/button';
import IconCall from '@/assets/icons/ic-call.svg';
import IconMail from '@/assets/icons/ic-mail.svg';
import IconCalendar from '@/assets/icons/ic-calendar.svg';
import React, { useState } from 'react';
import { Dialog } from '@/app/component/atom/dialog';
import { userSignOut } from '@/app/libs/action/user.actions';
import { ConfirmToast } from '@/app/component/module/toast/confirm.toast';
import { useTranslations } from 'next-intl';

type UserInfoModuleProps = {
  latest?: AppointmentModel;
  count: number;
};

export function UserInfoModule(props: UserInfoModuleProps) {
  const t = useTranslations('UserInfoModule');
  const latest = props.latest;
  const [dialogVisible, setDialogVisible] = useState<boolean>(false);
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const handleSignOut = async () => {
    try {
      await userSignOut();
      setDialogVisible(false);
      setToastVisible(true);
    } catch (e) {
      setDialogVisible(false);
    }
  };
  const upcomingReservationNotice = t('upcomingReservationNotice').split('/');
  return (
    latest && (
      <div className="mx-auto w-full bg-white p-6 lg:max-w-[860px] lg:px-[60px] lg:pb-[40px] lg:pt-[30px]">
        <div className="flex items-center justify-between">
          <p className="text-base font-bold lg:text-2xl">{`${latest.name} ${t('userName')}`} </p>
          <TextButton color="black" className="h-[38px] lg:h-12" onClick={() => setDialogVisible(true)}>
            {t('logout')}
          </TextButton>
          <Dialog
            visible={dialogVisible}
            display={{
              title: t('logout'),
              message: t('confirmLogout'),
              dismiss: t('cancel'),
              confirm: t('logout'),
            }}
            onConfirm={handleSignOut}
            onClose={() => setDialogVisible(false)}
          ></Dialog>
          <ConfirmToast visible={toastVisible} onClose={() => setToastVisible(false)} message={t('logoutSuccess')}></ConfirmToast>
        </div>
        <div className="flex pt-4 lg:pt-6">
          <div className="flex flex-1 gap-x-1">
            <IconCall className="size-6" />
            <p className="text-sm lg:text-base">{latest.mobile}</p>
          </div>
          <div className="flex flex-1 gap-x-1">
            <IconMail className="size-6" />
            <p className="text-sm lg:text-base">{latest.email}</p>
          </div>
        </div>
        <div className="flex gap-x-1 pt-3">
          <IconCalendar className="size-6" />
          <div className="text-sm lg:text-base">
            {upcomingReservationNotice[0]} <span className="inline text-orange-550">{`${props.count}${upcomingReservationNotice[1]}`}</span>{' '}
            {upcomingReservationNotice[2]}
          </div>
        </div>
      </div>
    )
  );
}
