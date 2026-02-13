'use client';

import {CalendarDate} from '@internationalized/date';
import {FormEvent, useRef, useState} from 'react';
import {AgreementChecker} from '@/app/components/AgreementChecker';
import {ConfirmBooking} from '@/app/components/ConfirmBooking';
import {BookingInfoSection} from '@/app/components/BookingInfoSection';
import {NameInput} from '@/app/components/booking-info/NameInput';
import {BirthDateInput} from '@/app/components/booking-info/BirthDateInput';
import {RequestsInput} from '@/app/components/booking-info/RequestsInput';
import {Form} from 'react-aria-components';
import {useRouter} from '@/i18n/navigation';
import {useTranslations} from 'next-intl';
import {makeAppointmentSimpleByPalette} from '@/lib/server/actions/make-appointment-simple';
import {VerifyPhone} from '@/app/components/VerifyPhone';
import {verifyPhoneAuthCode} from '@/lib/server/actions/verify-phone-auth-code';
import {EmailInput} from '@/app/components/booking-info/EmailInput';
import {getAdLanding} from '@/lib/server/actions/get-ad-landings';
import Image from 'next/image';
import {Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";
import {PaletteBookingCalendar} from "@/app/components/PaletteBookingCalendar";
import {PaletteTimeSelector} from "@/app/components/PaletteTimeSelector";

export function PaletteAdLandingBookingSection({ merchant, locale, landing }: {
  merchant: PaletteGoogleMerchant,
  locale: Locale,
  landing: NonNullable<Awaited<ReturnType<typeof getAdLanding>>>,
}) {
  const router = useRouter();
  const t = useTranslations('booking_section');
  const tInputInfo = useTranslations('input_booking_info');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedDate, setSelectedDate] = useState<CalendarDate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const validateField = (fieldName: string) => {
    const form = formRef.current;
    const field = form?.querySelector<HTMLFormElement>(`[name="${fieldName}"]`);
    return field ? field.reportValidity() : false;
  };

  const onFieldError = (fieldName: string, error: string) => {
    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: error,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get('email') as string;
      const countryCode = formData.get('countryCode') as string;
      const phone = formData.get('phone') as string;
      const verificationCode = formData.get('verificationCode') as string | null;

      if (!verificationCode || verificationCode.length !== 6) {
        onFieldError('verificationCode', t('verification_required'));
        alert(t('verification_required'));
        return;
      }

      const verification = await verifyPhoneAuthCode(countryCode, phone, verificationCode, locale);
      if (!verification.success) {
        onFieldError('verificationCode', verification.error ?? t('verification_required'));
        alert(verification.error ?? t('verification_required'));
        return;
      }
      const orgBirthDate = formData.get('birthDate') as string;
      const birthDate = `${orgBirthDate.slice(0, 4)}-${orgBirthDate.slice(4, 6)}-${orgBirthDate.slice(6, 8)}`;
      const result = await makeAppointmentSimpleByPalette(merchant, {
        date: formData.get('date') as string,
        time: formData.get('time') as string,
        name: formData.get('name') as string,
        birthDate,
        email,
        countryCode: formData.get('countryCode') as string,
        phone: formData.get('phone') as string,
        requests: formData.get('requests') as string,
        landingId: landing.id,
      }, locale);

      if (result.ok) {
        router.push(`/kakao/${merchant.hospitalId}/complete?email=${encodeURIComponent(email)}`);
      } else {
        const merged = { ...errors, ...result.errors };
        setErrors(merged);
        const specific = Object.values(result.errors).find((v) => !!v);
        alert((specific as string | undefined) ?? t('appointment_failed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInvalid = (e: FormEvent<HTMLFormElement>) => {
    const formEl = e.currentTarget as HTMLFormElement;
    const firstInvalidField = formEl.querySelector<HTMLElement>(':invalid');
    if (e.target !== firstInvalidField) return;

    const firstInvalidName = firstInvalidField?.getAttribute?.('name') ?? '';
    const fieldSpecific = (firstInvalidName && errors[firstInvalidName]) || '';
    const nativeMessage = 'validationMessage' in firstInvalidField ? firstInvalidField.validationMessage as string : undefined;
    const message = fieldSpecific || nativeMessage || t('fill_all_required_fields');
    alert(message);
  };

  return (
    <Form
      ref={formRef}
      validationErrors={errors}
      onSubmit={handleSubmit}
      onInvalid={handleInvalid}
      className="flex flex-col gap-3 lg:gap-4 items-center justify-center bg-[#F7F7F7] lg:py-15 pt-3"
    >
      {landing.ad_image_url && (
        <Image
          src={landing.ad_image_url}
          alt="Landing Image"
          width={800}
          height={0}
          sizes="(max-width: 800px) 100vw, 800px"
          className="max-w-[800px] w-full h-auto"
        />
      )}
      <PaletteBookingCalendar
        merchant={merchant}
        scheduleId={landing.schedule_id}
        isScheduleSelectionRequired={true}
        value={selectedDate}
        onChange={setSelectedDate}
        onVisibleRangeChange={() => setSelectedDate(null)}
      />
      <PaletteTimeSelector
        merchant={merchant}
        scheduleId={landing.schedule_id}
        selectedDate={selectedDate}
      />
      <AgreementChecker />
      <BookingInfoSection title={tInputInfo('title')}>
        <NameInput onFieldError={onFieldError} />
        <BirthDateInput onFieldError={onFieldError} />
        <EmailInput onFieldError={onFieldError} />
        <RequestsInput
          isRequired={true}
          placeholder={landing.request_placeholder_text ?? '요청 사항'}
        />
      </BookingInfoSection>
      <VerifyPhone
        merchantName={merchant.merchantName[locale] || merchant.merchantName['en'] || merchant.merchantName['ko'] || ''}
        locale={locale}
        validateField={validateField}
        onFieldError={onFieldError}
      />
      <ConfirmBooking isSubmitting={isSubmitting} />
    </Form>
  );
}
