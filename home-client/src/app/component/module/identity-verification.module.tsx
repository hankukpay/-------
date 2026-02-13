'use client';
import { Input } from '@/app/component/atom/input';
import { TextButton } from '@/app/component/atom/button';
import React, { useEffect, useState } from 'react';
import { useStore } from '@/app/libs/store';
import * as validator from 'validator';
import { requestVerification, requestVerifyCode } from '@/app/libs/action/identity-verification.actions';
import { CountryCodeDropdownModule } from '@/app/component/module/country-code-dropdown.module';
import * as _ from 'lodash';
import { InputErrorMessage } from '@/app/component/atom/input-error-message';
import { useTranslations } from 'next-intl';

export function IdentityVerificationModule() {
  const t = useTranslations('IdentityVerificationModule');
  const { mobile, setMobile, countryCode, verification, setVerification, setVerificationStatus, verifyCode, setVerifyCode } = useStore();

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
      const res = await requestVerifyCode(verification.id, { code: verifyCode });
      if (res.isValid) {
        setVerificationStatus('SUCCESS');
        alert(t('verificationCodeConfirmed'));
      } else {
        setVerificationStatus('FAIL');
        alert(t('verificationCodeIncorrect'));
      }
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
    <>
      <p className="w-full text-sm font-bold text-black lg:text-xl">{t('identityVerification')}</p>
      <div className="flex w-full gap-x-2 pt-3 lg:gap-x-5 lg:pt-5">
        <CountryCodeDropdownModule />
        <div className="flex-1">
          <Input
            type="tel"
            className="border px-4 py-3"
            placeholder={t('phoneNumberPlaceholder')}
            invalid={invalidMobile}
            onChange={(e) => {
              setMobile(e.target.value);
            }}
            readOnly={!_.isNil(verification) && verification.status === 'SUCCESS'}
          ></Input>
          {invalidMobile && <InputErrorMessage>{t('invalidPhoneNumber')}</InputErrorMessage>}
        </div>
        <TextButton color="black" onClick={requestVerificationHandler} disabled={invalidMobile} className="max-h-12">
          {t('verify')}
        </TextButton>
      </div>
      <div className="flex w-full gap-x-2 pt-3 lg:gap-x-5 lg:pt-5">
        <div className="flex-1">
          <Input
            className="border px-4 py-3"
            onChange={(e) => {
              setVerifyCode(e.target.value);
            }}
            placeholder={t('verificationCode')}
            readOnly={!_.isNil(verification) && verification.status === 'SUCCESS'}
          ></Input>
          {!_.isNil(verification) && verification.status === 'FAIL' && <InputErrorMessage>{t('verificationCodeMismatch')}</InputErrorMessage>}
        </div>
        <TextButton color="black" onClick={verificationHandler} className="max-h-12" disabled={invalidVerifyCode}>
          {t('confirm')}
        </TextButton>
      </div>
      <div className="pt-3 lg:pt-5">
        <ul className="flex list-outside list-disc bg-gray-10 py-4 pl-10 pr-5 text-xs text-gray-50">
          <li>{t('verificationInfo')}</li>
        </ul>
      </div>
    </>
  );
}
