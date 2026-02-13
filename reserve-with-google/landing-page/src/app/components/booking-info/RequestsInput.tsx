'use client';

import { FieldError, TextArea, TextField } from 'react-aria-components';
import { useTranslations } from 'next-intl';
import { FormLabel } from '@/app/components/forms/FormLabel';

export function RequestsInput({ placeholder, isRequired }: { placeholder?: string, isRequired?: boolean }) {
  const t = useTranslations('input_booking_info');
  return (
    <TextField name="requests" type="text" minLength={2} maxLength={1000} isRequired={isRequired} className="w-full">
      <FormLabel isRequired={isRequired}>{t('requests_label')}</FormLabel>
      <TextArea
        placeholder={placeholder ?? t('requests_placeholder')}
        className="h-30 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none"
      />
      <div className="h-6">
        <FieldError className="text-[#FF2E2E] text-sm align-top" />
      </div>
    </TextField>
  );
}
