import type { Metadata } from "next";
import { InstallmentSearch } from "@/components/InstallmentSearch";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "우리 병원 무이자 할부 조회 - 의원·치과·한의원 카드사 혜택",
  description:
    "우리 병원(의원, 치과, 한의원)의 무이자 할부 혜택을 한눈에 확인하세요! 사업자등록번호만 입력하면 삼성·현대·국민·신한·롯데·BC 등 주요 카드사의 무이자 할부 조건을 실시간으로 바로 조회할 수 있습니다.",
  openGraph: {
    title: "우리 병원 무이자 할부 조회 - 의원·치과·한의원 카드사 혜택",
    description:
      "우리 병원(의원, 치과, 한의원)의 무이자 할부 혜택을 한눈에 확인하세요! 사업자등록번호만 입력하면 삼성·현대·국민·신한·롯데·BC 등 주요 카드사의 무이자 할부 조건을 실시간으로 바로 조회할 수 있습니다.",
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "우리 병원 무이자 할부 조회 - 의원·치과·한의원",
      },
    ],
  },
};

export default function Home() {
  return <InstallmentSearch mockMode={env.MOCK_MODE} />;
}
