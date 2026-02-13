'use client';

import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';
import { useEffect } from 'react';

let didInit = false;

type DatadogInitProps = {
  locale: string;
  isBot?: boolean;
};

async function checkAdBlocker() {
  try {
    await fetch('https://browser-intake-datadoghq.com', {
      method: 'GET',
      mode: 'no-cors',
    });
    return false;
  } catch (error) {
    return true;
  }
}

export default function DatadogInit({ locale, isBot }: DatadogInitProps) {
  useEffect(() => {
    if (didInit) return;
    if (locale === 'ko') return;
    if (isBot) return;

    didInit = true;

    void checkAdBlocker().then((isBlocked) => {
      if (isBlocked) {
        console.log('Adblocker detected. Datadog RUM not initialized.');
        return;
      }

      datadogRum.init({
        applicationId: '90bf3abb-0f11-4a5f-9b6b-e6d02c1ec56e',
        clientToken: 'pubed159b0f9543449023ab5a14b753b6be',
        site: 'datadoghq.com',
        service: 'seye-home',
        env: 'production',
        version: '1.0.0',
        sessionSampleRate: 100,
        sessionReplaySampleRate: 100,
        trackUserInteractions: true,
        trackResources: true,
        trackLongTasks: true,
        defaultPrivacyLevel: 'allow',
        plugins: [reactPlugin({ router: false })],
        allowedTracingUrls: [{ match: 'https://seyeclinic.com/', propagatorTypes: ['tracecontext'] }],
      });
    });
  }, [isBot, locale]);

  return null;
}
