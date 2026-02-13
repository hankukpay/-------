'use client';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import React, { useEffect, useState } from 'react';
import * as validator from 'validator';
import * as dateFns from 'date-fns';
import { Input } from '@/app/component/atom/input';
import { InputErrorMessage } from '@/app/component/atom/input-error-message';
import { Textarea } from '@/app/component/atom/textarea';

export function AppointeeInfoBlock() {
  const t = useTranslations('AppointeeInfoBlock');
  const {
    requestDetails,
    setRequestDetails,
    setBirthDate,
    setName,
    email,
    birthDate,
    setEmail,
    invalidEmail,
    invalidBirth,
    setInvalidEmail,
    setInvalidBirth,
  } = useStore();

  useEffect(() => {
    setInvalidEmail(email ? !validator.isEmail(email) : false);
  }, [email, setInvalidEmail]);

  useEffect(() => {
    setInvalidBirth(birthDate ? !dateFns.isMatch(birthDate, 'yyyyMMdd') : false);
  }, [birthDate, setInvalidBirth]);

  useEffect(() => {
    return () => {
      setName(undefined);
      setEmail(undefined);
      setBirthDate(undefined);
      setRequestDetails(undefined);
    };
  }, [setBirthDate, setEmail, setName, setRequestDetails]);

  return (
    <div className="mx-auto w-[345px] bg-white py-6 lg:w-[800px] lg:px-[30px] lg:py-[40px]">
      <div className="flex w-full items-center gap-x-2 self-start lg:gap-x-2.5">
        <p className="text-sm font-bold text-black lg:text-xl">{t('appointmentInfo')}</p>
      </div>
      <div className="w-full pt-4 lg:pt-5">
        <Input
          className="border px-4 py-3"
          placeholder={t('userName')}
          onChange={(e) => {
            setName(e.target.value);
          }}
        ></Input>
      </div>
      <div className="w-full pt-4 lg:pt-5">
        <Input
          className="border px-4 py-3"
          placeholder={t('birthDate')}
          onChange={(e) => {
            setBirthDate(e.target.value);
          }}
        ></Input>
        {invalidBirth && <InputErrorMessage>{t('invalidBirthDate')}</InputErrorMessage>}
      </div>
      <div className="w-full pt-3 lg:pt-5">
        <Input
          type="email"
          className="border px-4 py-3"
          invalid={invalidEmail}
          placeholder={t('emailPlaceholder')}
          onChange={(e) => {
            setEmail(e.target.value);
          }}
        ></Input>
        {invalidEmail && <InputErrorMessage>{t('invalidEmail')}</InputErrorMessage>}
      </div>
      <div className="w-full pt-4 lg:pt-5">
        <Textarea
          className="h-[96px] border px-4 py-3"
          resizable={false}
          maxLength={100}
          placeholder={t('requestDetails')}
          value={requestDetails ?? ''}
          onChange={(e) => {
            setRequestDetails(e.target.value ?? '');
          }}
        />
      </div>
    </div>
  );
}
