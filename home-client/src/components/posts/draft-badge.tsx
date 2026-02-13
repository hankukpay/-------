import React from 'react';
import { cn } from '@/utilities/cn';

type DraftBadgeProps = {
  className?: string;
  label?: string;
};

export function DraftBadge({ className, label = 'Draft' }: DraftBadgeProps) {
  return (
    <span className={cn('inline-flex items-center rounded-full border border-black px-3 py-1 text-xs font-semibold uppercase tracking-wide text-black', className)}>
      {label}
    </span>
  );
}

