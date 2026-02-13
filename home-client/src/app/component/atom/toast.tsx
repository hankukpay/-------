'use client';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import React, { useEffect, useRef } from 'react';

const base = [
  // Basic layout
  'fixed isolate inline-flex cursor-default opacity-0 z-50',
  // position
  'left-1/2 bottom-0 transform -translate-x-1/2',
  // default toast area
  'mx-auto h-[122px]',
  // lg default toast area
  'mx-auto lg:h-[140px]',
];

export function Toast({
  visible,
  className,
  duration,
  children,
  onClose,
}: {
  visible: boolean;
  duration?: number;
  className?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<Element | null>(null);
  useEffect(() => {
    ref.current = document.getElementById('toast');
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration ?? 3000);
      return () => {
        if (timer) clearTimeout(timer);
      };
    }
  }, [duration, onClose, visible]);

  return (
    <>
      {ref.current && visible
        ? createPortal(
            <>
              <span
                className={clsx(
                  base,
                  className,
                  'opacity-100 transition-opacity duration-100',
                )}
              >
                {children}
              </span>
            </>,
            ref.current,
          )
        : null}
    </>
  );
}
