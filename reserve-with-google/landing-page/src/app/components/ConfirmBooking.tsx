'use client';

import { useTranslations } from 'next-intl';
import { Button } from 'react-aria-components';

export function ConfirmBooking({
  isSubmitting,
  label,
  type = 'submit',
  onPress,
}: {
  isSubmitting?: boolean;
  label?: string;
  type?: 'submit' | 'button';
  onPress?: () => void;
}) {
  const t = useTranslations('confirm_booking');
  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pt-0 -mt-4">
      <Button
        type={type}
        onPress={onPress}
        isDisabled={isSubmitting}
        className="w-full h-12 bg-[#892BF4] text-white items-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? t('processing') : (label ?? t('complete'))}
      </Button>
    </div>
  );
}
