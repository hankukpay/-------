'use client';
import * as Headless from '@headlessui/react';
import { FloatingIconButton, FloatingReservationButtons, SnsType } from '@/app/component/atom/floating-button';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import { Dropdown, DropdownButton, DropdownMenu } from '@/app/component/atom/dropdown';

export const getFloatingListByLanguage = (lang: string): SnsType[] => {
  let snsList: SnsType[] = [];
  switch (lang) {
    case 'ko': {
      snsList = ['instagram', 'youtube', 'kakao'];
      break;
    }
    case 'en': {
      snsList = ['instagram-global', 'facebook-global', 'whatsapp'];
      break;
    }
    case 'ja': {
      snsList = ['line', 'instagram-jp', 'x-jp', 'facebook-jp'];
      break;
    }
    case 'zh': {
      snsList = ['xiaohongshu', 'wechat', 'instagram-zh', 'facebook-global'];
      break;
    }
    default: {
      snsList = ['instagram-global', 'youtube-global'];
      break;
    }
  }
  return snsList;
};

const backgroundColors: { [key: string]: string } = {
  kakao: '#FFDC00',
  whatsapp: '#25D366',
  line: '#03C302',
  facebook: '#3772E3',
  'facebook-jp': '#3772E3',
  'facebook-global': '#3772E3',
  wechat: '#00C70A',
  instagram: '#000000',
  'instagram-jp': '#000000',
  'instagram-global': '#000000',
  'instagram-zh': '#000000',
  xiaohongshu: '#FF2842',
  'x-jp': '#000000',
  youtube: '#FF0000',
  'youtube-global': '#FF0000',

};

export function FloatingButtonModule() {
  const lang = useLocale();
  const pathname = usePathname();
  const t = useTranslations('FloatingButtonModule');
  const isCartReservationFlow = pathname.startsWith('/cart') || pathname.startsWith('/appointments');
  return (
    <>
      <div className="bottom-6 right-6 z-40 hidden flex-col gap-y-[10px] lg:fixed lg:bottom-[60px] lg:right-[60px] lg:flex">
        {getFloatingListByLanguage(lang).map((sns) => (
          <FloatingButton key={sns} sns={sns} />
        ))}
      </div>
      {!isCartReservationFlow && (
        <div className="fixed bottom-6 left-6 z-50 hidden min-w-30 lg:bottom-[60px] lg:left-[60px] lg:flex lg:min-w-[170px]">
          <FloatingReservationButtons />
        </div>
      )}
      <div className="sticky bottom-0 block lg:hidden">
        <div className="flex">
          {!isCartReservationFlow && (
            <div className="h-[60px] w-1/2 border-t border-gray-20 bg-orange-550 text-white">
              <FloatingReservationButtons />
            </div>
          )}
          <div className={`h-[60px] border-t border-gray-20 bg-black ${isCartReservationFlow ? 'w-full' : 'w-1/2'}`}>
            <Dropdown>
              <DropdownButton className="!size-full !justify-center gap-2 !border-black !bg-black !font-bold text-white" reverseIcon>{t('contactLabel')}</DropdownButton>
              <DropdownMenu className="!flex !w-[--button-width] flex-col !p-0">
                {getFloatingListByLanguage(lang).map((sns) => (
                  <Headless.MenuItem key={sns}>
                    {/*<FloatingButton key={sns} sns={sns} />*/}
                    <div className="h-[60px] cursor-pointer items-center p-2" style={{ backgroundColor: backgroundColors[sns] || '#FFFFFF' }}>
                      {sns === 'kakao' ? (
                        <FloatingIconButton type={sns} className="size-[42px] w-full !fill-kakao-1" />
                      ) : (
                        <FloatingIconButton type={sns} className="size-[42px] w-full"></FloatingIconButton>
                      )}
                    </div>
                  </Headless.MenuItem>
                ))}
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
      </div>
    </>
  );
}

type FloatingButtonProps = {
  sns: SnsType;
};

function FloatingButton(props: FloatingButtonProps) {
  const sns = props.sns;
  const backgroundColor = backgroundColors[sns] || '#FFFFFF'; // 기본 배경색은 흰색으로 설정
  return (
    <div className="size-[32px] cursor-pointer p-1 lg:size-[60px] lg:p-[9px]" style={{ backgroundColor }}>
      {sns === 'kakao' ? (
        <FloatingIconButton type={sns} className="size-6 !fill-kakao-1 lg:size-[42px]" />
      ) : (
        <FloatingIconButton type={sns} className="size-6 lg:size-[42px]"></FloatingIconButton>
      )}
    </div>
  );
}
