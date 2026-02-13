import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/Header";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { env } from "@/lib/env";

const GA_MEASUREMENT_ID = "G-8CBCHGW4MX";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "한국결제시스템 - 페이 포털",
    template: "%s | 한국결제시스템",
  },
  description:
    "병/의원 맞춤형 결제 솔루션 & 지원 포털. 무이자 할부 조회, KPN/KOCES 설치 가이드, 고객센터 등을 제공합니다.",
  metadataBase: new URL(env.SITE_URL),
  alternates: {
    canonical: "./",
  },
  verification: {
    other: {
      "naver-site-verification": "db9788598991b3eb38fb6fe3e8d17ce5431b6dd9",
    },
  },
  openGraph: {
    title: "한국결제시스템 - 페이 포털",
    description:
      "병/의원 맞춤형 결제 솔루션 & 지원 포털. 무이자 할부 조회, KPN/KOCES 설치 가이드, 고객센터 등을 제공합니다.",
    type: "website",
    locale: "ko_KR",
    siteName: "한국결제시스템",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "한국결제시스템 - 우리 병원 무이자 할부 조회",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "한국결제시스템 - 페이 포털",
    description:
      "병/의원 맞춤형 결제 솔루션 & 지원 포털. 무이자 할부 조회, KPN/KOCES 설치 가이드, 고객센터 등을 제공합니다.",
    images: [`${env.SITE_URL}/images/og/default.png`],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "한국결제시스템",
  url: env.SITE_URL,
  logo: `${env.SITE_URL}/images/og/default.png`,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+82-10-8251-4987",
    contactType: "customer service",
    availableLanguage: "Korean",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "한국결제시스템",
  alternateName: "Korea Payment Systems",
  url: env.SITE_URL,
  description:
    "병/의원 맞춤형 결제 솔루션 & 지원 포털. 무이자 할부 조회, KPN/KOCES 설치 가이드, 고객센터 등을 제공합니다.",
  publisher: {
    "@type": "Organization",
    name: "한국결제시스템",
  },
  inLanguage: "ko-KR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="//CvIMbXDrvVttUrPaPG0g"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={`${notoSansKR.variable} font-sans antialiased`}>
        <div className="min-h-screen flex flex-col">
          <Header />
          <Navigation />
          <main className="flex-1 max-w-4xl mx-auto w-full px-4 pb-8">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
