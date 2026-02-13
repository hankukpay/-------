import { routing } from '@/i18n/routing';
import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { FirehoseClient, PutRecordCommand } from '@aws-sdk/client-firehose';

const MAX_RAW_BODY_LOG_SIZE = 5000;

const intlMiddleware = createMiddleware(routing);
const localeSet = new Set(routing.locales);

const FIREHOSE_WRITER_ACCESS_KEY = process.env.FIREHOSE_WRITER_ACCESS_KEY;
const FIREHOSE_WRITER_SECRET_ACCESS_KEY = process.env.FIREHOSE_WRITER_SECRET_ACCESS_KEY;

let firehoseClientInstance: FirehoseClient | undefined;

if (FIREHOSE_WRITER_ACCESS_KEY && FIREHOSE_WRITER_SECRET_ACCESS_KEY) {
  firehoseClientInstance = new FirehoseClient({
    region: 'ap-northeast-2',
    credentials: {
      accessKeyId: FIREHOSE_WRITER_ACCESS_KEY,
      secretAccessKey: FIREHOSE_WRITER_SECRET_ACCESS_KEY,
    },
  });
}

export default async function middleware(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const pathname = request.nextUrl.pathname;
  const headersObject: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headersObject[key] = value;
  });

  const logData: Record<string, any> = {
    request_id: requestId,
    timestamp: new Date().toISOString(),
    method: request.method,
    pathname,
    search: request.nextUrl.search,
    ip: request.headers.get('x-forwarded-for') || request.headers.get('remote-addr'),
    headers: headersObject,
  };

  if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH' || request.method === 'DELETE') {
    const contentType = request.headers.get('content-type');
    const clonedRequestForLogging = request.clone();

    try {
      if (clonedRequestForLogging.body) {
        const textBody = await clonedRequestForLogging.text();
        if (textBody.length > MAX_RAW_BODY_LOG_SIZE) {
          logData.body = textBody.substring(0, MAX_RAW_BODY_LOG_SIZE) + '... (truncated)';
          logData.body_truncated = true;
        } else if (textBody.length === 0) {
          logData.body = null;
        } else {
          logData.body = textBody;
        }
      }
    } catch (error: any) {
      logData.body = `[Error reading body for logging: ${error.message}]`;
    }
  }

  const recordData = new TextEncoder().encode(JSON.stringify(logData) + '\n');
  const putRecordCommand = new PutRecordCommand({
    DeliveryStreamName: 'seye-home-req-logs',
    Record: {
      Data: recordData,
    },
  });
  if (firehoseClientInstance) {
    try {
      await firehoseClientInstance.send(putRecordCommand);
    } catch (e) {
      console.error('Failed to send log to Firehose:', e);
    }
  } else {
    console.log('HTTP Request:', JSON.stringify(logData));
  }

  // Bypass locale routing for landing pages (plain HTML, no locale prefix)
  if (pathname.startsWith('/landings/')) {
    return NextResponse.next();
  }

  const response = await intlMiddleware(request);

  const pathSegments = request.nextUrl.pathname.split('/').filter(Boolean);
  const firstSegment = pathSegments[0] ?? '';
  const secondSegment = pathSegments[1] ?? '';
  const isLocaleSegment = localeSet.has(firstSegment as (typeof routing.locales)[number]);
  const isPostsPage = isLocaleSegment ? secondSegment === 'posts' : firstSegment === 'posts';

  const linkHeader = response.headers.get('link');
  if (linkHeader) {
    const isAlternateEntry = (entry: string) => {
      const lower = entry.toLowerCase();
      return lower.includes('rel="alternate"') || lower.includes("rel='alternate'") || lower.includes('rel=alternate');
    };

    const isCanonicalEntry = (entry: string) => {
      const lower = entry.toLowerCase();
      return lower.includes('rel="canonical"') || lower.includes("rel='canonical'") || lower.includes('rel=canonical');
    };

    const rewriteFamilyDomain = (entry: string) => {
      if (!isAlternateEntry(entry)) {
        return entry;
      }

      return entry.replace(/<([^>]+)>/, (match, url) => {
        try {
          const parsedUrl = new URL(url);
          if (parsedUrl.hostname === 'family.seyeclinic.com') {
            parsedUrl.hostname = 'seyeclinic.com';
            parsedUrl.protocol = 'https:';
            parsedUrl.port = '';
            return `<${parsedUrl.toString()}>`;
          }
        } catch (error) {
          return match;
        }

        return match;
      });
    };

    let entries = linkHeader
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0);

    if (isPostsPage) {
      entries = entries.filter((entry) => !isAlternateEntry(entry));
    } else {
      entries = entries.filter((entry) => {
        const lower = entry.toLowerCase();
        return !(lower.includes('hreflang="x-default"') || lower.includes("hreflang='x-default'") || lower.includes('hreflang=x-default'));
      });

      const enEntry = entries.find((entry) => {
        const lower = entry.toLowerCase();
        return lower.includes('hreflang="en"') || lower.includes("hreflang='en'") || lower.includes('hreflang=en');
      });

      if (enEntry) {
        const hrefMatch = enEntry.match(/<([^>]+)>/);
        if (hrefMatch) {
          entries.push(`<${hrefMatch[1]}>; rel="alternate"; hreflang="x-default"`);
        }
      }
    }

    entries = entries.map(rewriteFamilyDomain);
    entries = entries.filter((entry) => !isCanonicalEntry(entry));

    const canonicalUrl = new URL(request.nextUrl.href);
    canonicalUrl.protocol = 'https:';
    canonicalUrl.hostname = 'seyeclinic.com';
    canonicalUrl.port = '';
    canonicalUrl.search = '';
    const canonicalEntry = `<${canonicalUrl.toString()}>; rel="canonical"`;

    entries.push(canonicalEntry);

    if (entries.length === 0) {
      response.headers.delete('link');
    } else {
      response.headers.set('link', entries.join(', '));
    }
  }

  return response;
}

// IndexNow API Key in /public/yadckhud4w3pmx9ptczqup8zvksqep2p.txt
export const config = {
  matcher: [
    '/',
    '/(en|ko|ja|zh)/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|admin|yadckhud4w3pmx9ptczqup8zvksqep2p.txt).*)',
  ],
  runtime: 'nodejs',
};
