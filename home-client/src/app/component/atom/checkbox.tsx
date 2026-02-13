'use client';
import * as Headless from '@headlessui/react';
import clsx from 'clsx';
import type React from 'react';

const base = [
  // Basic layout
  'relative isolate flex size-6 items-center justify-center bg-white border border-gray-30',
  // Background color
  'group-data-[checked]:bg-black group-data-[checked]:border-black',
  // disabled
  'group-data-[disabled]:border-gray-30 group-data-[disabled]:bg-zinc-350',
  // selected && disabled
  'group-data-[checked]:group-data-[disabled]:bg-gray-50 group-data-[checked]:group-data-[disabled]:border-gray-50',
];

export function Checkbox({
  invalid,
  className,
  ...props
}: {
  invalid?: boolean;
  className?: string;
} & Omit<Headless.CheckboxProps, 'className'>) {
  return (
    <Headless.Checkbox data-slot="control" {...props} className={clsx(className, 'group inline-flex focus:outline-none')}>
      <span className={clsx([base, invalid && 'border border-red-566'])}>
        <svg className="size-3 stroke-[--checkbox-check] opacity-0 group-data-[checked]:opacity-100" viewBox="0 0 14 11" fill="none">
          {/* Checkmark icon */}
          <path
            className="opacity-100 data-[indeterminate]:opacity-0"
            d="M1 4.35997L5.48 8.83997L13 1.15997"
            stroke={props.disabled ? '#ccc' : '#fff'}
            strokeWidth={2}
          />
        </svg>
      </span>
    </Headless.Checkbox>
  );
}
