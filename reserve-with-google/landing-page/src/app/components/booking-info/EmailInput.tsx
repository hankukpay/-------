'use client';

import { FieldError, Input, TextField } from 'react-aria-components';
import { useTranslations } from 'next-intl';
import { FormLabel } from '@/app/components/forms/FormLabel';

export function EmailInput({ onFieldError }: { onFieldError: (fieldName: string, error: string) => void }) {
  const t = useTranslations('input_booking_info');
  return (
    <TextField name="email" isRequired type="email" minLength={5} maxLength={40} className="w-full">
      <FormLabel isRequired>{t('email_label')}</FormLabel>
      <Input
        placeholder={t('email_placeholder')}
        className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none"
        onChange={() => onFieldError('email', '')}
      />
      <div className="h-6">
        <FieldError className="text-[#FF2E2E] text-sm align-top" />
      </div>
    </TextField>
  );
}
