'use client';
import clsx from 'clsx';

type BadgeProps = React.HTMLAttributes<HTMLSpanElement>;

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={clsx(className, 'inline-flex h-6 w-[59px] items-center gap-x-2.5 bg-orange-550 px-2.5 py-0.5 text-xxs font-bold text-white')}
    />
  );
}
