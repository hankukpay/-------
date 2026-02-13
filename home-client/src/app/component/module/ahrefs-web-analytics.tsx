'use client';

import Script from 'next/script';

type AhrefsWebAnalyticsProps = {
  dataKey: string;
};

export function AhrefsWebAnalytics(props: AhrefsWebAnalyticsProps) {
  return (
    <>
      <Script src="https://analytics.ahrefs.com/analytics.js" data-key={props.dataKey} async />
    </>
  );
}
