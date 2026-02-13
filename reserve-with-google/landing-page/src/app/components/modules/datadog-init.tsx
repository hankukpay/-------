'use client';

import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';
import { useEffect } from 'react';

let didInit = false;

type DatadogInitProps = {
  locale: string;
};

export default function DatadogInit({ locale }: DatadogInitProps) {
  useEffect(() => {
    if (didInit) return;
    if (locale === 'ko') return;

    didInit = true;
    datadogRum.init({
      applicationId: '24d0ea6f-cd6f-4a70-a285-d10ae2b681c3',
      clientToken: 'pubaf9e110dd5d775a4b894f5923dd07876',
      site: 'datadoghq.com',
      service: 'medipass-booking',
      env: 'production',
      version: '1.0.0',
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100,
      trackUserInteractions: true,
      trackResources: true,
      trackLongTasks: true,
      defaultPrivacyLevel: 'allow',
      plugins: [reactPlugin({ router: false })],
      allowedTracingUrls: [{ match: 'https://booking.medipass.me/', propagatorTypes: ['tracecontext'] }],
    });
  }, [locale]);

  return null;
}
