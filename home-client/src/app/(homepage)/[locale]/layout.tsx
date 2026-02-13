import '@/app/globals.css';
import { NavBottom } from '@/app/component/atom/nav-bottom';
import { NavTop } from '@/app/component/atom/nav-top';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { FloatingButtonModule } from '@/app/component/module/floating-button.module';
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google';
import {
  GOOGLE_ANALYTICS_ID,
  GOOGLE_SITE_VERIFICATION,
  GOOGLE_TAG_MANAGER_ID,
  META_FACEBOOK_PIXEL_ID,
  NAVER_SITE_VERIFICATION,
} from '@/app/libs/constants';
import { FacebookPixelModule } from '@/app/component/module/facebook-pixel.module';
import { NaverWebLogModule } from '@/app/component/module/naver-weblog.module';
	import { AhrefsWebAnalytics } from '@/app/component/module/ahrefs-web-analytics';
	import { AdminBar } from '@/components/AdminBar';
	import { TopBanner } from '@/components/TopBanner';
	import { LivePreviewListener } from '@/components/LivePreviewListener';
	import { draftMode, headers } from 'next/headers';
	import { getPayload } from 'payload';
	import payloadConfig from '@payload-config';
	import { getServerSideURL } from '@/utilities/getURL';
	import { isPhoneVerified } from '@/app/libs/action/user.actions';
import DatadogInit from '@/components/DatadogInit';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  const host = (await headers()).get('host');
  const isFamilySubdomain = host?.includes('family.seyeclinic.com');

  return {
    title: getMetaTitle(locale),
    description: getMetaDescription(locale),
    metadataBase: new URL(getServerSideURL()),
    verification: {
      google: GOOGLE_SITE_VERIFICATION,
      other: {
        'naver-site-verification': NAVER_SITE_VERIFICATION,
      },
    },
    openGraph: {
      title: getMetaTitle(locale),
      description: getMetaDescription(locale),
      images: [
        {
          url: `https://assets.seyeclinic.com/og-image.png`,
          width: 1200,
          height: 630,
          alt: 'Seye Clinic',
        },
      ],
    },
    robots: {
      index: !isFamilySubdomain,
      follow: true,
      nocache: false,
      'max-image-preview': 'large', // 이미지 미리보기를 크게 허용
      'max-snippet': -1, // 스니펫 제한 없음 (검색 엔진에서 텍스트를 자유롭게 사용할 수 있음)
      googleBot: {
        index: !isFamilySubdomain, // Google이 페이지를 인덱싱할 수 있도록 설정
        follow: true, // Google이 링크를 따라갈 수 있도록 설정
        noimageindex: false,
        'max-video-preview': 'large',
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: {
      'ahrefs-site-verification': '160ab547299efc38dd3e28d9e273e4d64d19c3c142a1c7ca4eb8e0d4aa77b7e0',
    },
  };
}

function getMetaTitle(locale: string) {
  switch (locale) {
    case 'ko':
      return '세상의 모든 예쁨, 세예클리닉';
    case 'en':
      return 'See Your Beauty, Seye Clinic';
    case 'ja':
      return 'See Your Beauty, Seye クリニック';
    case 'zh':
      return 'See Your Beauty, 世颜医院';
    default:
      return '세상의 모든 예쁨, 세예클리닉';
  }
}

function getMetaDescription(locale: string) {
  switch (locale) {
    case 'ko':
      return '저마다 원하는 아름다움을 모두가 가질 수 있도록, 세예 클리닉이 함께합니다. 신논현역, 강남역 인근에서 리프팅, 필러, 튠, 티타늄, 색소치료, 제모 등 맞춤형 피부 시술을 제공합니다.';
    case 'en':
      return 'Seye Clinic helps you achieve your desired beauty. Located near Gangnam station in Seoul, we offer lifting, fillers, pigmentation treatments, and hair removal.';
    case 'ja':
      return 'それぞれが求める美しさを皆が持てるように、韓国美容専門皮膚科Seyeクリニックが一緒にお手伝いします。江南駅近くでリフティング、フィラー、チューン、チタン、色素治療、脱毛などカスタマイズされた皮膚施術を提供しています。';
    case 'zh':
      return '为了让每个人都拥有自己想要的美丽,韩国皮肤科世颜医院与您同行。在江南站附近给您提供热玛吉，美版超声刀，丽珠兰，黄金微针，玻尿酸，各种溶脂针等个性化施术。';
    default:
      return '저마다 원하는 아름다움을 모두가 가질 수 있도록, 세예 클리닉이 함께합니다. 신논현역, 강남역 인근에서 리프팅, 필러, 튠, 티타늄, 색소치료, 제모 등 맞춤형 피부 시술을 제공합니다.';
  }
}

function isBotUserAgent(userAgent: string) {
  const normalized = userAgent.toLowerCase();
  const botTokens = ['bingbot', 'googleother', 'googlebot', 'adsbot-google'];
  const hasBotToken = botTokens.some((token) => normalized.includes(token));
  const isLighthouse = /\b(?:chrome-)?lighthouse\b/i.test(userAgent);

  return hasBotToken || isLighthouse;
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { isEnabled: draft } = await draftMode();
  const { locale } = await params;
  const payload = await getPayload({ config: payloadConfig });
  const phoneVerified = await isPhoneVerified();
  const userAgent = (await headers()).get('user-agent') ?? '';
  const isBot = isBotUserAgent(userAgent);

  const result = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    ...(!draft ? { where: { _status: { equals: 'published' } } } : {}),
    limit: 1,
    locale: locale as any,
  });
  const enableBlog = result.totalDocs > 0;

  const topBannerResult = await payload.find({
    collection: 'top-banners',
    draft,
    overrideAccess: draft,
    ...(!draft ? { where: { _status: { equals: 'published' } } } : {}),
    sort: 'order',
    depth: 0,
    limit: 50,
    locale: locale as any,
  });

  const topBannerItems = topBannerResult.docs
    .filter((doc) => Boolean(doc.enabled))
    .map((doc) => ({
      id: String(doc.id),
      text: typeof doc.text === 'string' ? doc.text : '',
      backgroundColor: doc.style?.backgroundColor ?? '#000000',
      textColor: doc.style?.textColor ?? '#FFFFFF',
      linkUrl: doc.link?.url ?? null,
      openInNewTab: Boolean(doc.link?.openInNewTab),
    }))
    .filter((item) => item.text.trim().length > 0);

  const messages = await getMessages();
  return (
    <html lang={locale}>
      <body>
        <DatadogInit locale={locale} isBot={isBot} />
        <NextIntlClientProvider messages={messages}>
          <div id="toast" />
          <div id="dialog" />
          <div id="pop-up" />
          <div id="site-header" className="sticky top-0 z-40 border-b border-gray-20 bg-white">
		        <AdminBar
		          adminBarProps={{
		            preview: draft,
		          }}
		        />
		        {draft && <LivePreviewListener />}
		        <TopBanner items={topBannerItems} />
		        <NavTop enableBlog={enableBlog} phoneVerified={phoneVerified} />
		      </div>
          {children}
          <NavBottom />
          <FloatingButtonModule />
        </NextIntlClientProvider>
        <GoogleAnalytics gaId={GOOGLE_ANALYTICS_ID} />
        <GoogleTagManager gtmId={GOOGLE_TAG_MANAGER_ID} />
        <FacebookPixelModule fpId={META_FACEBOOK_PIXEL_ID} />
        <NaverWebLogModule waId="s_2744048e0e1b" />
        <AhrefsWebAnalytics dataKey="r+nfYHtjfq+mnpDEACZ7kg" />
      </body>
    </html>
  );
}
