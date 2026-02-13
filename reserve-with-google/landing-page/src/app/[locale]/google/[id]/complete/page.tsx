'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

export default function CompletePage() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <div className="flex-grow flex flex-col items-center lg:bg-[#F7F7F7] bg-white lg:py-15">
      <BookingComplete email={email} />
    </div>
  );
}

function BookingComplete({ email }: { email: string }) {
  const t = useTranslations('booking_complete');
  return (
    <div className="w-full max-w-[740px] inline-flex items-start justify-center overflow-hidden bg-white px-[30px] pb-[30px] lg:pt-[60px] pt-[153px]">
      <div className="inline-flex w-full flex-col items-center justify-start gap-10">
        <div className="relative">
          <svg width="49" height="48" viewBox="0 0 49 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M24.5 4C35.5457 4 44.5 12.9543 44.5 24C44.5 35.0457 35.5457 44 24.5 44C13.4543 44 4.5 35.0457 4.5 24C4.5 12.9543 13.45
 4 24.5 4ZM24.5 6.7998C15.0007 6.7998 7.2998 14.5007 7.2998 24C7.2998 33.4993 15.0007 41.2002 24.5 41.2002C33.9993 41.2002 41.7002 33.4993
 41.7002 24C41.7002 14.5007 33.9993 6.7998 24.5 6.7998ZM31.168 18.7891C31.8367 18.0535 32.9754 17.9993 33.7109 18.668C34.4465 19.3367 34.500
 20.4754 33.832 21.2109L23.832 32.2109C23.1771 32.9314 22.0674 32.9999 21.3281 32.3662L14.3281 26.3662C13.5738 25.7192 13.487 24.5828 14.133
 23.8281C14.7808 23.0738 15.9173 22.987 16.6719 23.6338L22.3438 28.4961L31.168 18.7891Z" fill="#892BF4" />
          </svg>
        </div>
        <div className="flex self-stretch flex-col items-center justify-start gap-10">
          <div className="flex w-full flex-col items-center justify-start gap-3">
            <div className="self-stretch break-keep text-center text-2xl font-bold leading-[30px] text-black">
              {t('title')}
            </div>
            <div className="self-stretch break-keep text-center text-base font-medium leading-6 text-[#666666]">
              {t('description')}
            </div>
          </div>
          <div className="inline-flex w-full items-center justify-center bg-[#F7F7F7] px-4 py-4 lg:py-5">
            <div className="break-words text-base lg:text-xl font-medium lg:leading-[26px] leading-[24px] text-[#666666]">{email}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

