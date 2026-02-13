'use client';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { TextButton } from '@/app/component/atom/button';
import { useTranslations } from 'next-intl';
import * as _ from 'lodash';

const base = [
  // Basic layout
  'fixed isolate inline-flex cursor-default flex flex-col opacity-0 border border-black bg-black',
  // lg-position
  'lg:left-5 lg:top-20 lg:bottom-auto lg:transform-none',
  // position
  'left-1/2 bottom-1/2 transform -translate-x-1/2 translate-y-1/2',
  // default toast area
  'mx-auto w-[300px]',
  // lg default toast area
  'lg:w-[400px]',
];

/**
 * 홈화면에 뜨는 팝업은 최대 2개 이다.
 */
export function PopUp({
  order,
  visible,
  className,
  children,
  hideFor3Days,
  onClose,
}: {
  order: 'first' | 'second';
  visible: boolean;
  className?: string;
  children: React.ReactNode;
  hideFor3Days: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('EventPopup');
  const ref = useRef<Element | null>(null);
  useEffect(() => {
    ref.current = document.getElementById('pop-up');
  }, []);

  useEffect(() => {}, [visible]);

  return (
    <>
      {!_.isNil(ref.current) && visible
        ? createPortal(
            <div>
              <span className={clsx(base, className, 'block opacity-100', order === 'first' && 'z-50 lg:left-5', order === 'second' && 'z-[45] lg:left-[440px]')}>
                {children}
                <div className="flex w-full justify-between">
                  <TextButton color="black" className="w-1/2 truncate" onClick={hideFor3Days}>
                    {t('hideFor3Days')}
                  </TextButton>
                  <TextButton color="white" className="w-1/2 truncate" onClick={onClose}>
                    {t('close')}
                  </TextButton>
                </div>
              </span>
            </div>,
            ref.current,
          )
        : null}
    </>
  );
}
