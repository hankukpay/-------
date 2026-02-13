'use client';
import React, { useEffect } from 'react';
import { PopUp } from '@/app/component/atom/pop-up';
import dayjs from 'dayjs';
import { NowUtc } from '@/app/libs/utils';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import Image from 'next/image';
import { useRouter } from '@/i18n/routing';

dayjs.extend(utc);
dayjs.extend(timezone);

type PopupBaseProps = {
  popupKey: string;
  isVisible: boolean | undefined;
  setVisible: (visible: boolean) => void;
  dismissedUntil: Date | undefined;
  setDismissedUntil: (date: Date) => void;
  order: 'first' | 'second';
  imageUrl: string;
  redirectUrl: string;
  width?: number;
  height?: number;
};

export function PopupBaseModule({
  popupKey,
  isVisible,
  setVisible,
  dismissedUntil,
  setDismissedUntil,
  order,
  imageUrl,
  redirectUrl,
  width = 400,
  height = 500,
}: PopupBaseProps) {
  const router = useRouter();

  useEffect(() => {
    const shouldShowPopup = () => {
      if (dismissedUntil === undefined && isVisible !== false) {
        return true;
      }
      return NowUtc().isAfter(dayjs.utc(dismissedUntil));
    };

    // 컴포넌트 마운트 시에만 팝업 표시 여부를 결정
    const initialVisibility = shouldShowPopup();
    if (initialVisibility) {
      setVisible(true);
    }
  }, [dismissedUntil, isVisible, setVisible]);

  const closePopup = () => {
    setDismissedUntil(NowUtc().add(1, 'hour').toDate());
    setVisible(false);
  };

  const hideFor3Days = () => {
    setVisible(false);
    setDismissedUntil(NowUtc().add(3, 'day').toDate());
  };

  return (
    <PopUp order={order} visible={isVisible ?? false} onClose={closePopup} hideFor3Days={hideFor3Days}>
      <div className="size-full">
        <Image
          src={imageUrl}
          alt={popupKey}
          width={width}
          height={height}
          priority={true}
          className="w-[300px] cursor-pointer lg:w-[400px]"
          onClick={() => {
            if (redirectUrl !== 'https://seyeclinic.com') {
              router.push(redirectUrl);
            }
            closePopup();
          }}
        />
      </div>
    </PopUp>
  );
}
