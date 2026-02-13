'use client';
import React, { useEffect, useState } from 'react';
import { CountryCodeDropdownModule } from '@/app/component/module/country-code-dropdown.module';
import { Input } from '@/app/component/atom/input';
import { TextButton } from '@/app/component/atom/button';
import { useTranslations } from 'next-intl';
import { useStore } from '@/app/libs/store';
import * as _ from 'lodash';
import { requestVerification } from '@/app/libs/action/identity-verification.actions';
import * as validator from 'validator';
import { InputErrorMessage } from '@/app/component/atom/input-error-message';
import { userSignIn } from '@/app/libs/action/user.actions';
import { useRouter } from '@/i18n/routing';

export function LoginModule() {
  const t = useTranslations('loginModule');

  const { mobile, setMobile, countryCode, verifyCode, setVerifyCode, verification, setVerification, setVerificationStatus } = useStore();

  const router = useRouter();

  const [invalidMobile, setInvalidMobile] = useState<boolean>(false);
  useEffect(() => {
    setInvalidMobile(mobile ? !validator.isMobilePhone(mobile) : false);
  }, [mobile, setInvalidMobile]);

  const [invalidVerifyCode, setInvalidVerifyCode] = useState(false);
  useEffect(() => {
    setInvalidVerifyCode(verifyCode ? verifyCode.length != 6 : false);
  }, [setInvalidVerifyCode, verifyCode]);

  const requestVerificationHandler = async () => {
    if (!_.isEmpty(mobile) && !_.isNil(mobile) && !_.isEmpty(countryCode) && !_.isNil(countryCode)) {
      try {
        const res = await requestVerification({
          mobile: mobile,
          countryCode: countryCode,
        });
        setVerification({
          id: res.id,
          mobile: mobile,
          countryCode: countryCode,
          status: 'SENT',
        });
        alert(t('verificationCodeSent'));
      } catch {
        alert(t('verificationCodeRequestFailed'));
      }
    }
  };

  const verificationHandler = async () => {
    if (_.isNil(verification)) {
      return;
    }

    if (verification.status === 'SUCCESS') {
      alert(t('alreadyVerified'));
      return;
    }

    if (!_.isNil(verifyCode)) {
      const res = await userSignIn({
        mobile: verification.mobile,
        countryCode: verification.countryCode,
        id: verification.id,
        code: verifyCode,
      });

      if (res) {
        setVerificationStatus('SUCCESS');
        alert(t('verificationCodeConfirmed'));
      } else {
        setVerificationStatus('FAIL');
        alert(t('verificationCodeIncorrect'));
      }
    }
  };

  const onClickCheckAppointment = () => {
    if (!_.isNil(verification) && verification.status === 'SUCCESS') {
      router.push('/appointments/upcoming');
    } else {
      return;
    }
  };

  useEffect(() => {
    return () => {
      setMobile(undefined);
      setVerifyCode(undefined);
      setVerification(undefined);
    };
  }, [setMobile, setVerification, setVerifyCode]);

  return (
    <div>
      <p className="w-full pb-5 pt-6 text-center text-base font-bold text-black lg:pb-[40px] lg:pt-[60px] lg:text-2xl">{t('checkReservation')}</p>
      <div className="relative mx-auto max-h-[360px] bg-white p-6 lg:max-h-[486px] lg:w-[800px] lg:p-[60px]">
        <>
          <p className="w-full text-base font-bold text-black lg:text-xl">{t('phoneAuth')}</p>
          <div className="flex w-full gap-x-2 pt-4 lg:gap-x-5 lg:pt-6">
            <CountryCodeDropdownModule />
            <div className="flex-1">
              <Input
                type="tel"
                className="!h-12 border px-4 py-3"
                placeholder={t('phoneNumberPlaceholder')}
                onChange={(e) => {
                  setMobile(e.target.value);
                }}
              ></Input>
              {invalidMobile && <InputErrorMessage>{t('invalidPhoneNumber')}</InputErrorMessage>}
            </div>
            <TextButton color="black" className="!h-12" onClick={requestVerificationHandler}>
              {t('verify')}
            </TextButton>
          </div>
          <div className="flex w-full gap-x-2 pt-4 lg:gap-x-5 lg:pt-6">
            <div className="flex-1">
              <Input
                className="!h-12 border px-4 py-3"
                onChange={(e) => {
                  setVerifyCode(e.target.value);
                }}
                placeholder={t('verificationCode')}
              ></Input>
            </div>
            <TextButton color="black" className="!h-12" onClick={verificationHandler} disabled={invalidVerifyCode}>
              {t('confirm')}
            </TextButton>
          </div>
          <div className="pt-4 lg:pt-6">
            <ul className="flex list-outside list-disc bg-gray-10 py-4 pl-10 pr-5 text-xs text-gray-50">
              <li>{t('phoneInfoDescription')}</li>
            </ul>
          </div>
          <div className="pt-8 lg:pb-[40px] lg:pt-[60px]">
            <TextButton color="black" className="h-12 !w-full" onClick={onClickCheckAppointment}>
              {t('checkReservation')}
            </TextButton>
          </div>
        </>
      </div>
    </div>
  );
}
