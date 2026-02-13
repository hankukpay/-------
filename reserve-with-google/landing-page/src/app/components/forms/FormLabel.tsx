'use client';

import { Label } from 'react-aria-components';
import type { ReactNode } from 'react';

export function FormLabel({ children, isRequired, className }: {
  children: ReactNode;
  isRequired?: boolean;
  className?: string;
}) {
  return (
    <Label className={`block mb-1.5 text-sm font-medium text-[#1F2937] ${className ?? ''}`}>
      <span>{children}</span>
      {isRequired && (
        <span aria-hidden="true" className="text-[#FF2E2E] ml-0.5">*</span>
      )}
    </Label>
  );
}

