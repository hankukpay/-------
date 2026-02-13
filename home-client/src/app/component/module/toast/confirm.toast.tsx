import { Toast } from '@/app/component/atom/toast';
import React from 'react';

type ConfirmToastProps = {
  message: string;
  visible: boolean;
  onClose: () => void;
};

export function ConfirmToast(props: ConfirmToastProps) {
  return (
    <Toast visible={props.visible} onClose={props.onClose}>
      <div className="relative mx-auto flex max-h-[46px] justify-between gap-x-2 bg-black px-6 py-3 lg:max-h-[64px] lg:gap-x-4 lg:px-8 lg:py-5">
        <p className="w-full text-center text-sm font-bold text-white lg:text-base">{props.message}</p>
      </div>
    </Toast>
  );
}
