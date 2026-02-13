'use client';
import * as Headless from '@headlessui/react';
import React from 'react';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';

const styles = {
  base: [
    'relative isolate inline-flex items-center justify-center whitespace-nowrap font-bold lg:text-base text-sm flex-none px-4 py-2 lg:px-6 lg:py-3 cursor-pointer',
  ],
  outline: [
    'relative isolate inline-flex items-center justify-center whitespace-nowrap bg-white text-black border border-zinc-350 text-sm font-medium flex-none px-4 py-[5px] cursor-pointer',
  ],
};

type ButtonProps = (
  | { color: 'white' | 'black'; disabled?: boolean; outline?: never }
  | {
      outline: true;
      disabled?: never;
      color?: never;
    }
) & {
  className?: string;
  children: React.ReactNode;
} & (Omit<Headless.ButtonProps, 'className'> | Omit<React.ComponentPropsWithoutRef<typeof Link>, 'className'>);

export function TextButton({ color, outline, disabled, className, children, ...props }: ButtonProps) {
  const classes = clsx(
    className,
    outline ? styles.outline : styles.base,
    color === 'black' && 'bg-black text-white',
    color === 'white' && 'bg-white text-black',
    disabled && '!cursor-not-allowed !bg-zinc-350 !text-white',
  );

  return 'href' in props ? (
    <Link {...props} className={classes}>
      <TouchTarget>{children}</TouchTarget>
    </Link>
  ) : (
    <Headless.Button {...props} className={clsx(classes, 'cursor-default select-none')}>
      <TouchTarget>{children}</TouchTarget>
    </Headless.Button>
  );
}

/**
 * Expand the hit area to at least 44×44px on touch devices
 */
export function TouchTarget({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span
        className="absolute left-1/2 top-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2 [@media(pointer:fine)]:hidden"
        aria-hidden="true"
      />
      {children}
    </>
  );
}
