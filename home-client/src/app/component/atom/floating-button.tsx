'use client';
import KakaoTalkIcon from '@/assets/icons/ic-kakaotalk.svg';
import WhatsAppIcon from '@/assets/icons/ic-whatsapp.svg';
import LineIcon from '@/assets/icons/ic-line.svg';
import FacebookIcon from '@/assets/icons/ic-facebook.svg';
import WechatIcon from '@/assets/icons/ic-wechat.svg';
import InstagramIcon from '@/assets/icons/ic-instagram.svg';
import XiaohongshuIcon from '@/assets/icons/ic-xiaohongshu.svg';
import XIcon from '@/assets/icons/ic-x.svg';
import YouTubeIcon from '@/assets/icons/ic-youtube.svg';
import { Link, useRouter } from '@/i18n/routing';
import clsx from 'clsx';
import { useLocalStore } from '@/app/libs/local-store';
import { getProductsByCodes } from '@/app/libs/action/product.actions';
import { useState } from 'react';
import { useTranslations } from 'next-intl';

export type SnsType =
  | 'kakao'
  | 'whatsapp'
  | 'line'
  | 'facebook'
  | 'wechat'
  | 'instagram'
  | 'instagram-global'
  | 'instagram-zh'
  | 'facebook-global'
  | 'instagram-jp'
  | 'facebook-jp'
  | 'x-jp'
  | 'xiaohongshu'
  | 'youtube'
  | 'youtube-global'
;

type FloatingButtonProps = {
  className?: string;
  type: SnsType;
};

export function FloatingIconButton(props: FloatingButtonProps) {
  return (
    <div className="cursor-pointer">
      {props.type === 'kakao' && (
        <Link href="http://pf.kakao.com/_rRNzn" target="_blank">
          <KakaoTalkIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'whatsapp' && (
        <Link href="https://wa.me/821028516424" target="_blank">
          <WhatsAppIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'line' && (
        <Link href="https://bit.ly/3M9U9Jz" target="_blank">
          <LineIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'wechat' && (
        <Link href="https://assets.seyeclinic.com/sns/wechat/wechat_qr.jpg" target="_blank">
          <WechatIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'facebook' && (
        <Link href="https://facebook.com/seye.kr" target="_blank">
          <FacebookIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'facebook-jp' && (
        <Link href="https://facebook.com/seye.jp" target="_blank">
          <FacebookIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'facebook-global' && (
        <Link href="https://facebook.com/seye.global" target="_blank">
          <FacebookIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'youtube' && (
        <Link href="https://www.youtube.com/@SeyeClinic" target="_blank">
          <YouTubeIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'youtube-global' && (
        <Link href="https://www.youtube.com/@SeyeClinic" target="_blank">
          <YouTubeIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'instagram' && (
        <Link href="https://www.instagram.com/seye_clinic/" target="_blank">
          <InstagramIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'instagram-jp' && (
        <Link href="https://www.instagram.com/seye_jp/" target="_blank">
          <InstagramIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'instagram-global' && (
        <Link href="https://www.instagram.com/seye_global/" target="_blank">
          <InstagramIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'instagram-zh' && (
        <Link href="https://www.instagram.com/seyeclinic_tw/" target="_blank">
          <InstagramIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'x-jp' && (
        <Link href="https://x.com/seye_jp" target="_blank">
          <XIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
      {props.type === 'xiaohongshu' && (
        <Link href="https://www.xiaohongshu.com/user/profile/6708e536000000001d032f99" target="_blank">
          <XiaohongshuIcon className={clsx(props.className, 'fill-white')} />
        </Link>
      )}
    </div>
  );
}

export function FloatingReservationButtons() {
  const router = useRouter();
  const cartProducts = useLocalStore((s) => s.cartProducts);
  const setCartProducts = useLocalStore((s) => s.setCartProducts);
  const t = useTranslations('FloatingReservationButtons');
  const CONSULT_CODE = 'XX00001';
  const VISIT_CODE = 'XX00002';

  const TOOLTIP: Record<string, string> = {
    [VISIT_CODE]: t('visitReservationTooltip'),
    [CONSULT_CODE]: t('consultReservationTooltip'),
  };

  const [tipText, setTipText] = useState<string>('');
  const [tipPos, setTipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [tipVisible, setTipVisible] = useState<boolean>(false);

  const handleReserve = async (code: string) => {
    const prods = await getProductsByCodes([code]);
    const nextProducts = [...cartProducts];
    for (const product of prods) {
      if (!nextProducts.some((p) => p.id === product.id)) {
        nextProducts.push(product);
      }
    }
    setCartProducts(nextProducts);
    router.push('/cart');
  };

  const onMouseEnter = (code: string) => {
    setTipText(TOOLTIP[code]);
    setTipVisible(true);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    setTipPos({ x: e.clientX + 16, y: e.clientY - 64 });
  };
  const onMouseLeave = () => {
    setTipVisible(false);
  };

  return (
    <>
      {/*<button*/}
      {/*  onClick={() => handleReserve(VISIT_CODE)}*/}
      {/*  onMouseEnter={() => onMouseEnter(VISIT_CODE)}*/}
      {/*  onMouseMove={onMouseMove}*/}
      {/*  onMouseLeave={onMouseLeave}*/}
      {/*  className="inline-flex items-center justify-center self-stretch rounded-[100px] bg-black py-2.5 shadow-[0px_3px_30px_3px_rgba(0,0,0,0.10)] lg:py-3.5"*/}
      {/*>*/}
      {/*  <span className="text-xs font-bold leading-5 text-white lg:text-base lg:leading-6">{t('visitReservationLabel')}</span>*/}
      {/*</button>*/}
      <button
        onClick={() => handleReserve(CONSULT_CODE)}
        onMouseEnter={() => onMouseEnter(CONSULT_CODE)}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        className="flex size-full items-center justify-center self-stretch rounded-[100px] bg-orange-550 lg:py-3.5 lg:shadow-[0px_3px_30px_3px_rgba(0,0,0,0.10)]"
      >
        <span className="text-base font-bold leading-5 text-white lg:text-base lg:leading-6">{t('consultReservationLabel')}</span>
      </button>
      {tipVisible && (
        <div
          style={{ top: tipPos.y, left: tipPos.x }}
          className="pointer-events-none fixed z-[100] hidden whitespace-pre-wrap break-words rounded-lg bg-black px-3.5 py-2.5 text-xxs text-white lg:block lg:text-sm"
        >
          {tipText}
        </div>
      )}
    </>
  );
}
