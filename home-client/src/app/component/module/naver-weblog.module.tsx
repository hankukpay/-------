'use client';

import Script from 'next/script';

type NaverWebLogModuleProps = {
  waId: string;
};

export function NaverWebLogModule(props: NaverWebLogModuleProps) {
  return (
    <>
      <Script id="naver-wcs" strategy="beforeInteractive" src="//wcs.naver.net/wcslog.js" />
      <Script id="naver-analytics" strategy="afterInteractive">
        {`
          if (!wcs_add) var wcs_add={};
          wcs_add["wa"] = "${props.waId}";
          if (!_nasa) var _nasa={};
          if(window.wcs){
            wcs.inflow();
            wcs_do();
          }
        `}
      </Script>
    </>
  );
}
