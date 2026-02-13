'use client';

import { FieldError, Input, TextField } from 'react-aria-components';
import { useTranslations } from 'next-intl';
import { FormLabel } from '@/app/components/forms/FormLabel';

export function NameInput({ onFieldError }: { onFieldError: (fieldName: string, error: string) => void }) {
  const t = useTranslations('input_booking_info');
  return (
    <TextField name="name" isRequired type="text" minLength={2} maxLength={64} className="w-full">
      <FormLabel isRequired>{t('name_label')}</FormLabel>
      <Input
        placeholder={t('name_placeholder')}
        className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none"
        onChange={() => onFieldError('name', '')}
      />
      <div className="h-6">
        <FieldError className="text-[#FF2E2E] text-sm align-top" />
      </div>
    </TextField>
  );
}
