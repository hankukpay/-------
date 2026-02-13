import type { Metadata } from "next";
import { GuidePageLayout } from "@/components/GuidePageLayout";
import { kpnGuideSteps, kpnDownloadLinks } from "@/data/guide-kpn";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "KPN 카드 단말기 오류 해결 가이드 - 설치부터 문제해결까지",
  description:
    "KPN 결제 단말기가 작동하지 않나요? FDK 에이전트 실행 확인, COM 포트 설정, 드라이버 설치까지 단계별 가이드를 따라하면 누구나 쉽게 해결할 수 있습니다. 설치 파일 다운로드도 무료로 제공합니다.",
  openGraph: {
    title: "KPN 카드 단말기 오류 해결 가이드 - 설치부터 문제해결까지",
    description:
      "KPN 결제 단말기가 작동하지 않나요? FDK 에이전트 실행 확인, COM 포트 설정, 드라이버 설치까지 단계별 가이드를 따라하면 누구나 쉽게 해결할 수 있습니다. 설치 파일 다운로드도 무료로 제공합니다.",
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "KPN 카드 단말기 오류 해결 가이드",
      },
    ],
  },
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "KPN 카드 단말기 오류 해결 방법",
  description:
    "KPN 결제 단말기 연동 오류 시 해결 방법을 단계별로 안내합니다.",
  step: kpnGuideSteps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.title,
    text: step.description,
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "홈",
      item: env.SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "KPN 설치 가이드",
      item: `${env.SITE_URL}/guide`,
    },
  ],
};

export default function GuidePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <GuidePageLayout
        alertMessage="💡 단말기 연동 오류 시 아래 순서대로 확인해 주세요."
        guideSteps={kpnGuideSteps}
        downloadTitle="에이전트 설치 파일 다운로드"
        downloadLinks={kpnDownloadLinks}
      />
    </>
  );
}
