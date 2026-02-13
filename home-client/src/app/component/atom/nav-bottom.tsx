'use client';
import { AdaptiveBox } from './adaptive-box';
import SEYELogoWhite from '@/assets/icons/seye-logo-white.svg';
import { Link } from '@/i18n/routing';
import { getFloatingListByLanguage } from '@/app/component/module/floating-button.module';
import { useLocale, useTranslations } from 'next-intl';
import { FloatingIconButton } from '@/app/component/atom/floating-button';

const afterCareNoticeLinks: Record<string, string> = {
  ko: 'https://kindly-umbrella-8bf.notion.site/KO-1165da2c9b2681df86c2d95a5eac2212',
  en: 'https://kindly-umbrella-8bf.notion.site/EN-Precautions-After-Treatments-1165da2c9b2680198a4cdf09d0cf202c',
  ja: 'https://kindly-umbrella-8bf.notion.site/JA-1165da2c9b26812f8d17c30e12e50a51',
  zh: 'https://kindly-umbrella-8bf.notion.site/ZH-1165da2c9b268158883cea3f044c5e99',
};

const minorSurgeryConsentUrl =
  'https://file.notion.so/f/f/1bc21016-5e1a-400b-bb7d-2776240c0339/40daaae0-ada8-42ae-8798-1dee8b25a5ab/SEYE_%E1%84%86%E1%85%B5%E1%84%89%E1%85%A5%E1%86%BC%E1%84%82%E1%85%A7%E1%86%AB%E1%84%8C%E1%85%A1_%E1%84%89%E1%85%B5%E1%84%89%E1%85%AE%E1%86%AF_%E1%84%83%E1%85%A9%E1%86%BC%E1%84%8B%E1%85%B4%E1%84%89%E1%85%A5.pdf?table=block&id=1adb7b95-14a0-8039-89e9-cb3d058bab0a&spaceId=1bc21016-5e1a-400b-bb7d-2776240c0339&expirationTimestamp=1744934400000&signature=3wWX5bD-z68W6rON1k5uAY2sqb-H8cEpP5j-TcYsgrA&downloadName=%5BSEYE%5D+%E1%84%86%E1%85%B5%E1%84%89%E1%85%A5%E1%86%BC%E1%84%82%E1%85%A7%E1%86%AB%E1%84%8C%E1%85%A1+%E1%84%89%E1%85%B5%E1%84%89%E1%85%AE%E1%86%AF+%E1%84%83%E1%85%A9%E1%86%BC%E1%84%8B%E1%85%B4%E1%84%89%E1%85%A5.pdf';
const certificateFeeInfoUrl = 'https://kindly-umbrella-8bf.notion.site/SEYE-1ad5da2c9b26809a83abe7bfe5e66959';

export function NavBottom() {
  const lang = useLocale();
  const t = useTranslations('NavBottom');
  const currentYear = new Date().getFullYear();
  return (
    <AdaptiveBox className="sticky bg-black py-[30px]">
      <div className="gap-x-8 px-6 lg:flex lg:px-[100px]">
        <SEYELogoWhite className="h-[22px] w-[110px]"></SEYELogoWhite>
        <div className="hidden flex-col lg:block">
          <div className="flex gap-x-4">
            <p className="text-xxs font-bold text-white">{t('companyName')}</p>
            <p className="text-xxs font-bold text-white">{t('companyAddress')}</p>
            <p className="text-xxs font-bold text-white">&bull; {t('parkingInfo')}</p>
          </div>
          <div className="flex gap-x-4 pt-1">
            <p className="text-xxs font-bold text-white">{`${t('representative')}: ${t('representativeName')}`}</p>
            <p className="text-xxs font-bold text-white">{`${t('privacyOfficer')}: ${t('representativeName')}`}</p>
            <Link href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=470-03-03420">
              <p className="text-xxs font-bold text-white">{`${t('businessRegistrationNumber')}: 470-03-03420`}</p>
            </Link>
          </div>
          <br />
          <div className="flex gap-x-4">
            <p className="text-xxs font-bold text-white">{`${t('phoneNumber')}: ${t('phoneNumberValue')}`}</p>
            <p className="text-xxs font-bold text-white">{`${t('email')}: info@seyeclinic.com`}</p>
          </div>
          <div className="flex gap-x-4">
            <p className="text-xxs font-bold text-white">{t('operatingHours')}</p>
          </div>
          <br />
          <div className="flex gap-x-4 pt-1">
            <Link href={afterCareNoticeLinks[lang]}>
              <p className="text-xxs font-bold text-white">{t('afterCareNotice')}</p>
            </Link>
            {lang === 'ko' && (
              <>
                <p className="text-xxs font-bold text-gray-50">|</p>
                <Link href={minorSurgeryConsentUrl}>
                  <p className="text-xxs font-bold text-white">{`미성년자 시술 동의서`}</p>
                </Link>
                <p className="text-xxs font-bold text-gray-50">|</p>
                <Link href={certificateFeeInfoUrl}>
                  <p className="text-xxs font-bold text-white">{`제증명수수료비용 안내`}</p>
                </Link>
              </>
            )}
          </div>
          <p className="pt-1 text-xxs text-gray-40">{`Copyright © ${currentYear} SEYE CLINIC. All Rights Reserved.`}</p>
        </div>
        <div className="block flex-col pt-5 lg:hidden">
          <div className="flex gap-x-4">
            <p className="text-xxs font-bold text-white">{t('companyName')}</p>
            <p className="text-xxs font-bold text-white">{t('companyAddress')}</p>
          </div>
          <p className="text-xxs font-bold text-white">&bull; {t('parkingInfo')}</p>
          <br />
          <div className="flex gap-x-4 pt-1">
            <p className="text-xxs font-bold text-white">{`${t('representative')}: ${t('representativeName')}`}</p>
            <p className="text-xxs font-bold text-white">{`${t('privacyOfficer')}: ${t('representativeName')}`}</p>
          </div>
          <Link href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=470-03-03420">
            <p className="text-xxs font-bold text-white">{`${t('businessRegistrationNumber')}: 470-03-03420`}</p>
          </Link>
          <br />
          <div className="flex gap-x-4 pt-1">
            <p className="text-xxs font-bold text-white">{`${t('phoneNumber')}: ${t('phoneNumberValue')}`}</p>
            <p className="text-xxs font-bold text-white">{`${t('email')}: info@seyeclinic.com`}</p>
          </div>
          <div className="flex gap-x-4">
            <p className="text-xxs font-bold text-white">{t('operatingHours')}</p>
          </div>
          <br />
          <div className="flex gap-x-4 pt-1">
            <Link href={afterCareNoticeLinks[lang]}>
              <p className="text-xxs font-bold text-white">{t('afterCareNotice')}</p>
            </Link>
            {lang === 'ko' && (
              <>
                <p className="text-xxs font-bold text-gray-50">|</p>
                <Link href={minorSurgeryConsentUrl}>
                  <p className="text-xxs font-bold text-white">{`미성년자 시술 동의서`}</p>
                </Link>
                <p className="text-xxs font-bold text-gray-50">|</p>
                <Link href={certificateFeeInfoUrl}>
                  <p className="text-xxs font-bold text-white">{`제증명수수료비용 안내`}</p>
                </Link>
              </>
            )}
          </div>
          <p className="pt-1 text-xxs text-gray-40">{`Copyright © ${currentYear} SEYE CLINIC. All Rights Reserved.`}</p>
        </div>
        <div className="flex gap-x-3 pt-5 lg:hidden lg:pr-[100px] lg:pt-0">
          {getFloatingListByLanguage(lang).map((sns) => (
            <FloatingIconButton key={sns} type={sns} className="size-[30px]"></FloatingIconButton>
          ))}
        </div>
      </div>
      <div className="hidden h-fit gap-x-3 pt-5 lg:flex lg:pr-[100px] lg:pt-0">
        {getFloatingListByLanguage(lang).map((sns) => (
          <FloatingIconButton key={sns} type={sns} className="size-[30px]"></FloatingIconButton>
        ))}
      </div>
    </AdaptiveBox>
  );
}
