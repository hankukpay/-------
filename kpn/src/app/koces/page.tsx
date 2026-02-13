import type { Metadata } from "next";
import { GuidePageLayout } from "@/components/GuidePageLayout";
import { kocesGuideSteps, kocesDownloadLinks } from "@/data/guide-koces";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "KOCES 카드 단말기 오류 해결 가이드 - 설치부터 문제해결까지",
  description:
    "KOCES 결제 단말기 연동 오류가 발생했나요? 에이전트 실행 확인부터 포트 설정, 드라이버 재설치까지 단계별 가이드를 따라하면 누구나 쉽게 해결할 수 있습니다. 설치 파일 다운로드도 무료로 제공합니다.",
  openGraph: {
    title: "KOCES 카드 단말기 오류 해결 가이드 - 설치부터 문제해결까지",
    description:
      "KOCES 결제 단말기 연동 오류가 발생했나요? 에이전트 실행 확인부터 포트 설정, 드라이버 재설치까지 단계별 가이드를 따라하면 누구나 쉽게 해결할 수 있습니다. 설치 파일 다운로드도 무료로 제공합니다.",
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "KOCES 카드 단말기 오류 해결 가이드",
      },
    ],
  },
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "KOCES 카드 단말기 오류 해결 방법",
  description:
    "KOCES 결제 단말기 연동 오류 시 해결 방법을 단계별로 안내합니다.",
  step: kocesGuideSteps.map((step, index) => ({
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
      name: "KOCES 설치 가이드",
      item: `${env.SITE_URL}/koces`,
    },
  ],
};

export default function KocesPage() {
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
        alertMessage="💡 KOCES 단말기 연동 오류 시 아래 순서대로 확인해 주세요."
        guideSteps={kocesGuideSteps}
        downloadTitle="KOCES 설치 파일 다운로드"
        downloadLinks={kocesDownloadLinks}
      />
    </>
  );
}
