'use client';
import * as Headless from '@headlessui/react';
import type React from 'react';
import IconDown from '@/assets/icons/ic-down.svg';
import IconUp from '@/assets/icons/ic-up.svg';
import clsx from 'clsx';
import { Link } from '@/i18n/routing';

export function Dropdown(props: Headless.MenuProps) {
  return <Headless.Menu {...props} />;
}

export function DropdownButton<T extends React.ElementType>({
  children,
  className,
  reverseIcon,
  ...props
}: {
  className?: string;
  reverseIcon?: boolean;
} & Omit<Headless.MenuButtonProps<T>, 'className'>) {
  return (
    <Headless.MenuButton
      {...props}
      className={clsx(
        className,
        'h-12 w-30 border border-gray-20 bg-white px-4 py-3 data-[open]:border-black',
        'text-base font-medium',
        'group flex items-center justify-between',
      )}
    >
      {children}
      <IconDown
        className={clsx({
          'group-data-[open]:hidden': reverseIcon !== true,
          'hidden group-data-[open]:block': reverseIcon === true,
        })}
      />
      <IconUp
        className={clsx({
          'hidden group-data-[open]:block': reverseIcon !== true,
          'group-data-[open]:hidden': reverseIcon === true,
        })}
      />
    </Headless.MenuButton>
  );
}

export function DropdownMenu({
  className,
  ...props
}: {
  className?: string;
} & Omit<Headless.MenuItemsProps, 'className'>) {
  return (
    <Headless.MenuItems
      {...props}
      transition
      anchor="bottom start"
      className={clsx(
        className,
        // Anchor positioning
        '[--anchor-gap:theme(spacing.1)] [--anchor-max-height:248px] data-[anchor~=start]:[--anchor-offset:-0px] sm:data-[anchor~=start]:[--anchor-offset:-0px]',
        // Base styles
        'isolate w-max rounded-none p-1',
        // Handle scrolling when menu won't fit in viewport
        'overflow-y-auto',
        // Popover background
        'bg-white',
        // Shadows
        'shadow-dropdown ring-1 ring-gray-20',
        // Define grid at the menu level if subgrid is supported
        'supports-[grid-template-columns:subgrid]:grid supports-[grid-template-columns:subgrid]:grid-cols-[auto_1fr_1.5rem_0.5rem_auto]',
        // Transitions
        'transition data-[closed]:data-[leave]:opacity-0 data-[leave]:duration-100 data-[leave]:ease-in',
      )}
    />
  );
}

export function DropdownItem({
  className,
  ...props
}: { className?: string } & (
  | Omit<React.ComponentPropsWithoutRef<typeof Link>, 'className'>
  | Omit<React.ComponentPropsWithoutRef<'button'>, 'className'>
)) {
  let classes = clsx(
    className,
    // Base styles
    'cursor-default px-4 py-2',
    // Text styles
    'text-left text-base font-medium',
    // Focus
    'data-[focus]:bg-gray-10',
    // Use subgrid when available but fallback to an explicit grid layout if not
    'col-span-full grid grid-cols-[auto_1fr_1.5rem_0.5rem_auto] items-center supports-[grid-template-columns:subgrid]:grid-cols-subgrid',
  );

  return (
    <Headless.MenuItem>
      {'href' in props ? <Link {...props} className={classes} /> : <button type="button" {...props} className={classes} />}
    </Headless.MenuItem>
  );
}
