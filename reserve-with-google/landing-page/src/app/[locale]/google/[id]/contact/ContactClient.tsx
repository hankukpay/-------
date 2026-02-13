'use client';

import React, {useCallback, useMemo, useState} from 'react';
import IcKakao from '@/assets/icons/ic-kakaotalk-logo.svg';
import IcLine from '@/assets/icons/ic-line-logo.svg';
import IcWeChat from '@/assets/icons/ic-wechat-logo.svg';
import IcWhatsApp from '@/assets/icons/ic-whatsapp-logo.svg';
import {useTranslations} from 'next-intl';
import {useRouter, useSearchParams} from 'next/navigation';
import {Locale, PaletteGoogleMerchant} from "@/lib/server/actions/type";

export function ContactClient({ merchant, locale }: {
  merchant: PaletteGoogleMerchant;
  locale: Locale;
}) {
  const t = useTranslations('contact_messenger');
  const b = useTranslations('booking_request_email');
  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get('email') || '';
  const name = searchParams.get('name') || '';
  const date = searchParams.get('date') || '';
  const time = searchParams.get('time') || '';
  const country = searchParams.get('country') || '';
  const phone = searchParams.get('phone') || '';
  const requests = searchParams.get('requests') || '';
  const service = searchParams.get('service') || '';

  const message = useMemo(() => {
    const lines = [
      `${t('message_header')}`,
      `${t('field_name')}: ${name}`,
      `${t('field_date')}: ${date}`,
      `${t('field_time')}: ${time}`,
    ];
    if (service) lines.push(`${t('field_service')}: ${service}`);
    if (requests) lines.push(`${t('field_requests')}: ${requests}`);
    lines.push(`${t('field_email')}: ${email}`);
    if (country || phone) lines.push(`${t('field_phone')}: ${country ? '+' + country + ' ' : ''}${phone}`);
    return lines.join('\n');
  }, [t, name, date, time, service, requests, email, country, phone]);

  const goComplete = useCallback(() => {
    router.push(`/google/${merchant.hospitalId}/complete?email=${encodeURIComponent(email)}`);
  }, [email, merchant.hospitalId, router]);

  const [engaged, setEngaged] = useState(false);
  const [lastCopyOk, setLastCopyOk] = useState<boolean | null>(null);

  const openKakao = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
      setLastCopyOk(true);
    } catch {
      setLastCopyOk(false);
    }
    if (merchant.kakaoLink) {
      window.open(merchant.kakaoLink, '_blank');
    }
    setEngaged(true);
  }, [message, merchant.kakaoLink]);

  const openLine = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
      setLastCopyOk(true);
    } catch {
      setLastCopyOk(false);

    }
    if (merchant.lineLink) {
      const lineId = merchant.lineLink.trim();
      let url: string;
      if (lineId.startsWith('@')) {
        url = `https://line.me/R/oaMessage/${lineId}/?${encodeURIComponent(message)}`;
      } else {
        url = `https://line.me/R/ti/p/${lineId}`;
      }
      window.open(url, '_blank');
      setEngaged(true);
    }
  }, [message, merchant.lineLink]);

  const openWeChat = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
      setLastCopyOk(true);
    } catch {
      setLastCopyOk(false);
    }
    if (merchant.wechatLink) {
      window.open(merchant.wechatLink, '_blank');
    }
    setEngaged(true);
  }, [message, merchant.wechatLink]);

  const openWhatsApp = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message);
      setLastCopyOk(true);
    } catch {
      setLastCopyOk(false);
    }
    if (merchant.whatsAppLink) {
      const id = merchant.whatsAppLink.trim();
      const isPhone = /^[+]?\d+$/.test(id);
      let url: string;
      if (isPhone) {
        const phone = id.replace(/[^\d]/g, '');
        url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
      } else {
        // Treat as WhatsApp Business short link code
        url = `https://wa.me/message/${encodeURIComponent(id)}?text=${encodeURIComponent(message)}`;
      }
      window.open(url, '_blank');
      setEngaged(true);
    }
  }, [message, merchant.whatsAppLink]);

  // Order buttons based on locale preference
  const order = useMemo(() => {
    switch (locale) {
      case 'ko':
        return ['kakao', 'line', 'whatsapp', 'wechat'];
      case 'ja':
        return ['line', 'whatsapp', 'wechat', 'kakao'];
      case 'zh':
        return ['wechat', 'line', 'whatsapp', 'kakao'];
      default:
        return ['whatsapp', 'line', 'kakao', 'wechat'];
    }
  }, [locale]);

  const buttons = useMemo(() => {
    const items: {
      key: string;
      show: boolean;
      onClick: () => void;
      label: string;
      className: string;
      icon: React.ReactNode;
    }[] = [
      {
        key: 'kakao',
        show: !!merchant.kakaoLink,
        onClick: openKakao,
        label: b('kakaotalk'),
        className: 'bg-[#FFE812] text-black',
        icon: <IcKakao className="w-8 h-8" />,
      },
      {
        key: 'line',
        show: !!merchant.lineLink,
        onClick: openLine,
        label: b('line'),
        className: 'bg-[#3ACE01] text-white',
        icon: <IcLine className="w-8 h-8" />,
      },
      {
        key: 'wechat',
        show: !!merchant.wechatLink,
        onClick: openWeChat,
        label: b('wechat'),
        className: 'bg-[#00C70A] text-white',
        icon: <IcWeChat className="w-8 h-8" />,
      },
      {
        key: 'whatsapp',
        show: !!merchant.whatsAppLink,
        onClick: openWhatsApp,
        label: b('whatsapp'),
        className: 'bg-[#25D366] text-white',
        icon: <IcWhatsApp className="w-8 h-8" />,
      },
    ];
    return items
      .filter(i => i.show)
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }, [
    openKakao,
    b,
    openLine,
    openWeChat,
    openWhatsApp,
    order,
    merchant.kakaoLink,
    merchant.lineLink,
    merchant.wechatLink,
    merchant.whatsAppLink,
  ]);

  return (
    <div className="flex-grow flex flex-col items-center lg:bg-[#F7F7F7] bg-white lg:py-15">
      <div
        className="w-full max-w-[740px] inline-flex items-start justify-center overflow-hidden bg-white px-[20px] lg:px-[30px] pb-[20px] lg:pb-[30px] pt-[24px] lg:pt-[60px]">
        <div className="inline-flex w-full flex-col items-center justify-start gap-6 lg:gap-8">
          <div className="flex w-full flex-col items-center justify-start gap-3">
            <div className="self-stretch break-words text-center text-2xl font-bold leading-[30px] text-black">
              {t('title')}
            </div>
            <div
              className="self-stretch break-words whitespace-pre-line text-center text-base font-medium leading-6 text-[#666666]">
              {t('description')}
            </div>
          </div>

          <div className="mt-1.5 border border-[#EEE] rounded-md p-3 bg-[#FAFAFA]">
            <pre className="whitespace-pre-wrap text-sm text-[#333]">{message}</pre>
            <div className="mt-2 flex justify-end">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    setLastCopyOk(true);
                  } catch {
                    setLastCopyOk(false);
                  }
                }}
                className="h-8 px-3 bg-[#E0E0E0] text-[#333] rounded"
              >
                {t('copy')}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 w-full">
            {buttons.map((btn) => (
              <button
                key={btn.key}
                onClick={btn.onClick}
                className={`w-full h-12 ${btn.className} font-bold rounded-sm inline-flex items-center justify-center gap-2`}
              >
                <span className="shrink-0">{btn.icon}</span>
                <span>{btn.label}</span>
              </button>
            ))}
            <button onClick={() => {
              goComplete();
            }} className="self-center h-10 text-[#666666] underline">
              {t('none')}
            </button>
          </div>
          <div className="max-w-[800px] flex-grow w-full bg-white p-[20px] lg:p-[30px] pt-0 -mt-1">
            <div
              className={`text-sm mb-2 text-center inline-flex items-start justify-center gap-2 w-full ${engaged ? 'text-[#2E7D32]' : 'text-[#666666]'}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10Zm-1.2-6.2 6.4-6.4-1.4-1.4-5 5-2.3-2.3-1.4 1.4 3.7 3.7Z"
                  fill={engaged ? '#2E7D32' : '#666666'} />
              </svg>
              <span>{t('hint_copied')}</span>
              {lastCopyOk === false && (
                <span className="text-[#B00020] ml-2">{t('copy_failed_hint')}</span>
              )}
            </div>
            <button
              disabled={!engaged}
              onClick={() => {
                if (!engaged) return;
                goComplete();
              }}
              className="w-full h-12 bg-[#892BF4] text-white font-bold rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('done')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
