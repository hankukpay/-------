'use client';
import { useSessionStore } from '@/app/libs/session-store';
import { useSearchParams } from 'next/navigation';
import * as _ from 'lodash';
import { useEffect } from 'react';

export function ReferralPointModule() {
  const searchParams = useSearchParams();
  const rp = searchParams.get('rp') ?? undefined;
  const setReferralCode = useSessionStore((state) => state.setReferralCode);
  const sourceURL = useSessionStore((state) => state.sourceURL);
  const setSourceURL = useSessionStore((state) => state.setSourceURL);
  const userAgent = useSessionStore((state) => state.userAgent);
  const setUserAgent = useSessionStore((state) => state.setUserAgent);
  const referer = useSessionStore((state) => state.referer);
  const setReferer = useSessionStore((state) => state.setReferer);
  const ip = useSessionStore((state) => state.ip);
  const setIP = useSessionStore((state) => state.setIP);
  useEffect(() => {
    if (!_.isNil(rp)) {
      setReferralCode(rp);
    }

    if (_.isNil(sourceURL)) {
      setSourceURL(window.location.href);
    }

    if (_.isNil(userAgent)) {
      setUserAgent(window.navigator.userAgent);
    }

    if (_.isNil(referer)) {
      setReferer(document.referrer);
    }
    if (_.isNil(ip)) {
      fetch('https://api64.ipify.org?format=json')
        .then((response) => response.json())
        .then((data) => {
          setIP(data.ip);
        });
    }
  }, [ip, referer, rp, setIP, setReferer, setReferralCode, setSourceURL, setUserAgent, sourceURL, userAgent]);
  return undefined;
}
