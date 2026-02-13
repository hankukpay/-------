'use client';

import { Button, FieldError, Input, Text, TextField } from 'react-aria-components';
import React from 'react';
import { useTranslations } from 'next-intl';
import { sendAuthCode } from '@/lib/server/actions/send-auth-code';
import { useCodeSending } from '@/app/components/hooks/useCodeSending';
import { useCodeVerification } from '@/app/components/hooks/useCodeVerification';
import { FormLabel } from '@/app/components/forms/FormLabel';

export function VerifyEmail({ locale, validateField, onFieldError }: {
  locale: string,
  validateField: (fieldName: string) => boolean,
  onFieldError: (fieldName: string, error: string) => void
}) {
  const t = useTranslations('verify_email');
  const tFields = useTranslations('input_booking_info');
  const emailInputRef = React.useRef<HTMLInputElement>(null);
  const verificationCodeInputRef = React.useRef<HTMLInputElement>(null);

  const { isSending, setIsSending, hasSentCode, cooldown, startCooldown } = useCodeSending();
  const {
    verifyCooldown,
    startVerifyCooldown,
  } = useCodeVerification();

  const handleSendCode = () => {
    const isValidEmail = validateField('email');
    if (!isValidEmail) {
      return;
    }
    const email = emailInputRef.current?.value;
    if (email) {
      setIsSending(true);
      sendAuthCode(email, locale).then((result) => {
        if (result.success) {
          startCooldown(10);
          startVerifyCooldown(300);
        } else if (result.error) {
          onFieldError('email', result.error);
        }
      }).finally(() => setIsSending(false));
    }
  };

  const sendButtonText = hasSentCode ? t('resend') : t('send');

  return (
    <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
      <div className="flex lg:max-w-[740px] flex-col items-center gap-6">
        <div className="flex w-full justify-start">
          <p className="text-xl font-bold">{t('title')}</p>
        </div>
        <div className="w-full flex flex-col">
          <div className="flex gap-5">
            <TextField
              name="email" className="flex-1 group"
              isRequired type="email" minLength={5} maxLength={40}
              onChange={() => onFieldError('email', '')}
            >
              <FormLabel isRequired>{tFields('email_label')}</FormLabel>
              <Input
                ref={emailInputRef}
                placeholder={t('email_placeholder')}
                className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none group-data-[readonly]:bg-[#F7F7F7] group-data-[readonly]:opacity-50"
                onChange={() => onFieldError('email', '')}
              />
              <div className="h-6 flex flex-row-reverse justify-between">
                {cooldown > 0 ?
                  <Text slot="description" className="text-[#892BF4] text-sm align-top">
                    {t('resend_cooldown', { cooldown })}
                  </Text> : <div />
                }
                <FieldError className="text-[#FF2E2E] text-sm align-top" />
              </div>
            </TextField>
            <Button
              className="h-12 bg-black w-18.5 mt-6 text-white text-base font-bold data-[disabled]:bg-[#CCCCCC] cursor-pointer data-[disabled]:cursor-not-allowed"
              onPress={handleSendCode}
              isDisabled={isSending || cooldown > 0}
            >
              {sendButtonText}
            </Button>
          </div>
          <div className="flex gap-5">
            <TextField
              name="verificationCode" className="flex-1 group" aria-label="Verification code"
              isRequired type="text" minLength={6} maxLength={6} pattern="[0-9]*"
              isReadOnly={!hasSentCode}
              onChange={() => onFieldError('verificationCode', '')}
            >
              <FormLabel isRequired>{t('verification_code_label')}</FormLabel>
              <Input
                ref={verificationCodeInputRef}
                placeholder={t('verification_code_placeholder')}
                className="h-12 border-1 border-[#CCCCCC] w-full px-4 py-3 data-[focused]:outline-none group-data-[readonly]:bg-[#F7F7F7] group-data-[readonly]:opacity-50"
                onChange={() => onFieldError('verificationCode', '')}
              />
              <div className="h-6 flex flex-row-reverse justify-between">
                {verifyCooldown > 0 ?
                  <Text slot="description" className="text-[#892BF4] text-sm align-top justify-self-end">
                    {t('verify_cooldown', { minutes: Math.floor(verifyCooldown / 60), seconds: verifyCooldown % 60 })}
                  </Text> : <div />
                }
                <FieldError className="text-[#FF2E2E] text-sm align-top" />
              </div>
            </TextField>
          </div>
          <ul className="bg-[#F7F7F7] p-4 text-[#666666] text-sm list-disc list-inside">
            <li>{t('instruction')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
