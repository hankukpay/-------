'use client';

import {CalendarDate} from '@internationalized/date';
import {FormEvent, useRef, useState} from 'react';
import {AgreementChecker} from '@/app/components/AgreementChecker';
import {VerifyEmail} from '@/app/components/VerifyEmail';
import {ConfirmBooking} from '@/app/components/ConfirmBooking';
import {BookingInfoSection} from '@/app/components/BookingInfoSection';
import {NameInput} from '@/app/components/booking-info/NameInput';
import {BirthDateInput} from '@/app/components/booking-info/BirthDateInput';
import {PhoneInput} from '@/app/components/booking-info/PhoneInput';
import {RequestsInput} from '@/app/components/booking-info/RequestsInput';
import {Form} from 'react-aria-components';
import {makeAppointmentByPalette} from '@/lib/server/actions/make-appointment';
import {verifyAuthCode} from '@/lib/server/actions/verify-auth-code';
import {useRouter} from '@/i18n/navigation';
import {useTranslations} from 'next-intl';
import {getPaletteText, Locale, PaletteGoogleMerchant, PaletteGoogleServiceFeed} from "@/lib/server/actions/type";
import {PaletteProductSelector} from "@/app/components/PaletteProductSelector";
import {PaletteBookingCalendar} from "@/app/components/PaletteBookingCalendar";
import {PaletteTimeSelector} from "@/app/components/PaletteTimeSelector";

export function PaletteGoogleBookingSection({merchant, locale, serviceFeeds}: {
    merchant: PaletteGoogleMerchant
    serviceFeeds: PaletteGoogleServiceFeed[]
    locale: Locale,
}) {
    const router = useRouter();
    const t = useTranslations('booking_section');
    const tConfirm = useTranslations('confirm_booking');
    const tInputInfo = useTranslations('input_booking_info');
    const tVerify = useTranslations('verify_email');
    const tCalendar = useTranslations('booking_calendar');
    const tTime = useTranslations('time_selector');
    const tAgreements = useTranslations('agreements');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [selectedDate, setSelectedDate] = useState<CalendarDate | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const formRef = useRef<HTMLFormElement>(null);
    const hasAnyMessenger = Boolean(merchant.kakaoLink || merchant.lineLink || merchant.wechatLink || merchant.whatsAppLink);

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

    const getFieldLabel = (fieldName: string): string | null => {
        switch (fieldName) {
            case 'name':
                return tInputInfo('name_label');
            case 'birthDate':
                return tInputInfo('birth_date_label');
            case 'countryCode':
                return tInputInfo('country_code_label');
            case 'phone':
                return tInputInfo('phone_label');
            case 'email':
                return tInputInfo('email_label');
            case 'requests':
                return tInputInfo('requests_label');
            case 'verificationCode':
                return tVerify('verification_code_label');
            case 'date':
                return tCalendar('date_selection');
            case 'time':
                return tTime('time_selection');
            case 'privacyConsent':
                return tAgreements('privacy_consent');
            case 'ageConsent':
                return tAgreements('age_consent');
            case 'foreignMessengerConsent':
                return tAgreements('foreign_messenger_consent');
            default:
                return null;
        }
    };

    const alertWithLabel = (fieldName: string | null | undefined, message: string) => {
        const label = fieldName ? getFieldLabel(fieldName) : null;
        alert(label ? `[${label}] ${message}` : message);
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
            const verificationCode = formData.get('verificationCode') as string | null;

            if (!verificationCode || verificationCode.length !== 6) {
                onFieldError('verificationCode', t('verification_required'));
                alertWithLabel('verificationCode', t('verification_required'));
                return;
            }

            const verification = await verifyAuthCode(email, verificationCode, locale);
            if (!verification.success) {
                const msg = verification.error ?? t('verification_required');
                onFieldError('verificationCode', msg);
                alertWithLabel('verificationCode', msg);
                return;
            }

            const orgBirthDate = formData.get('birthDate') as string;
            const birthDate = `${orgBirthDate.slice(0, 4)}-${orgBirthDate.slice(4, 6)}-${orgBirthDate.slice(6, 8)}`;
            const selectedServiceId = formData.get('selectedService') as string | null;
            const service = selectedServiceId
                ? serviceFeeds.find((s) => String(s.id) === String(selectedServiceId))
                : undefined;
            const serviceName = selectedServiceId ? getPaletteText(service?.name, locale) : '';
            const result = await makeAppointmentByPalette(merchant, {
                date: formData.get('date') as string,
                time: formData.get('time') as string,
                name: formData.get('name') as string,
                birthDate,
                email,
                countryCode: formData.get('countryCode') as string,
                phone: formData.get('phone') as string,
                requests: formData.get('requests') as string,
                serviceId: formData.get('selectedService') as string,
            }, locale, serviceName);

            if (result.ok) {
                const date = formData.get('date') as string;
                const time = formData.get('time') as string;
                const name = formData.get('name') as string;
                const country = formData.get('countryCode') as string;
                const phone = formData.get('phone') as string;
                const requests = (formData.get('requests') as string) || '';
                if (!hasAnyMessenger) {
                    router.push(`/google/${merchant.hospitalId}/complete?email=${encodeURIComponent(email)}`);
                } else {
                    const params = new URLSearchParams({
                        email,
                        name,
                        date,
                        time,
                        country,
                        phone,
                        requests,
                        service: serviceName,
                    });
                    router.push(`/google/${merchant.hospitalId}/contact?${params.toString()}`);
                }
            } else {
                const merged = {...errors, ...result.errors};
                setErrors(merged);
                const firstErrorField = Object.keys(result.errors).find((k) => !!result.errors[k]);
                const specific = firstErrorField ? result.errors[firstErrorField] : undefined;
                if (specific && firstErrorField) {
                    alertWithLabel(firstErrorField, specific);
                } else {
                    alert(t('appointment_failed'));
                }
            }
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') {
                return;
            }
            console.error(error);
            alert(t('appointment_failed'));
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
        alertWithLabel(firstInvalidName, message);
    };

    return (
        <Form
            ref={formRef}
            validationErrors={errors}
            onSubmit={handleSubmit}
            onInvalid={handleInvalid}
            className="flex flex-col gap-3 lg:gap-4 items-center justify-center bg-[#F7F7F7] lg:py-15 pt-3"
        >
            <PaletteProductSelector services={serviceFeeds} locale={locale}/>
            <PaletteBookingCalendar
                merchant={merchant}
                isScheduleSelectionRequired={false}
                value={selectedDate}
                onChange={setSelectedDate}
                onVisibleRangeChange={() => setSelectedDate(null)}
            />
            <PaletteTimeSelector
                merchant={merchant}
                selectedDate={selectedDate}
            />
            <AgreementChecker/>
            <BookingInfoSection title={tInputInfo('title')}>
                <NameInput onFieldError={onFieldError}/>
                <BirthDateInput onFieldError={onFieldError}/>
                <PhoneInput locale={locale} onFieldError={onFieldError}/>
                <RequestsInput/>
            </BookingInfoSection>
            <VerifyEmail
                locale={locale}
                validateField={validateField}
                onFieldError={onFieldError}
            />
            <ConfirmBooking
                isSubmitting={isSubmitting}
                label={hasAnyMessenger ? tConfirm('next') : tConfirm('complete')}
            />
        </Form>
    );
}
