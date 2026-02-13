'use client';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import React, { useEffect, useState } from 'react';
import { TextButton } from '@/app/component/atom/button';

const base = [
  // Basic layout
  'fixed isolate inline-flex cursor-default z-50 shadow border transition-opacity duration-100',
  // position
  'left-1/2 bottom-1/2 transform -translate-x-1/2',
  // default toast area
  'mx-auto w-[345px] h-[160px]',
];

type DialogProps = {
  className?: string;
  visible: boolean;
  display: {
    title: string;
    message: string;
    dismiss?: string;
    confirm: string;
  };
  onConfirm: () => void;
  onClose?: () => void;
};

export function Dialog(props: DialogProps) {
  const { className, visible, display, onConfirm, onClose } = props;
  const [container, setContainer] = useState<Element | null>(null);

  useEffect(() => {
    setContainer(document.getElementById('dialog'));
  }, []);
  return (
    <>
      {container
        ? createPortal(
            visible ? (
              <span
                className={clsx(
                  base,
                  className,
                  'opacity-100',
                )}
              >
                <div className="relative w-full bg-gray-10">
                  <div className="px-[28px] py-6">
                    <p className="text-xl font-bold">{display.title}</p>
                    <p className="pt-4 text-sm text-gray-60">{display.message}</p>
                  </div>
                  <div className="flex w-full">
                    {props.display.dismiss && (
                      <div className="flex-1">
                        <TextButton color="white" className="h-12 w-full" onClick={onClose}>
                          {display.dismiss}
                        </TextButton>
                      </div>
                    )}
                    <div className="flex-1">
                      <TextButton color="black" className="h-12 w-full" onClick={onConfirm}>
                        {display.confirm}
                      </TextButton>
                    </div>
                  </div>
                </div>
              </span>
            ) : null,
            container,
          )
        : null}
    </>
  );
}
