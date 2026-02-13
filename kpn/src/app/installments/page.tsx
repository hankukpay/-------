import type { Metadata } from "next";
import Link from "next/link";
import { cardPolicies } from "@/data/card-policies";
import { env } from "@/lib/env";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "카드사별 무이자 할부 안내 - 병원 결제 혜택 총정리",
  description:
    "병/의원에서 사용 가능한 카드사별 무이자 할부 정책을 한눈에 확인하세요. 삼성·현대·국민·신한·롯데·BC·하나·우리·NH농협카드의 고객센터 번호와 공식 홈페이지 링크를 제공합니다. 사업자등록번호로 우리 병원 혜택도 조회 가능합니다.",
  openGraph: {
    title: "카드사별 무이자 할부 안내 - 병원 결제 혜택 총정리",
    description:
      "병/의원에서 사용 가능한 카드사별 무이자 할부 정책을 한눈에 확인하세요. 삼성·현대·국민·신한·롯데·BC·하나·우리·NH농협카드의 고객센터 번호와 공식 홈페이지 링크를 제공합니다. 사업자등록번호로 우리 병원 혜택도 조회 가능합니다.",
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/default.png`,
        width: 1200,
        height: 630,
        alt: "카드사별 무이자 할부 안내",
      },
    ],
  },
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
      name: "카드사별 무이자 할부 안내",
      item: `${env.SITE_URL}/installments`,
    },
  ],
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "카드사별 무이자 할부 안내",
  description: "병/의원에서 사용 가능한 주요 카드사 고객센터 정보",
  numberOfItems: cardPolicies.length,
  itemListElement: cardPolicies.map((card, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Organization",
      name: card.name,
      telephone: card.customerService,
      url: card.website,
    },
  })),
};

export default function InstallmentsPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      <div className="bg-white p-6 rounded-[15px] shadow-card border border-black/5 mb-8">
        <h2 className="text-xl md:text-2xl font-bold text-primary mb-2">
          카드사별 무이자 할부 안내
        </h2>
        <p className="text-[#6c757d] mb-4">
          각 카드사의 고객센터 및 공식 홈페이지 정보입니다.
          <br />
          <span className="text-sm">가맹점 조건에 따라 적용 혜택이 다를 수 있습니다.</span>
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800">
          <p className="text-sm">
            우리 병원에 적용되는 정확한 혜택은{" "}
            <Link href="/" className="underline font-medium">
              무이자 할부 조회
            </Link>
            에서 사업자등록번호로 확인하세요.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cardPolicies.map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-xl shadow-card border border-black/5 overflow-hidden"
          >
            <div
              className="px-4 py-3 text-white font-bold"
              style={{ backgroundColor: card.color }}
            >
              {card.name}
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-3">
                <span className="font-medium">고객센터</span>
                <br />
                <a
                  href={`tel:${card.customerService}`}
                  className="text-lg font-bold text-gray-900"
                >
                  {card.customerService}
                </a>
              </p>
              <a
                href={card.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm text-primary hover:underline"
              >
                공식 홈페이지 →
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-amber-50 border border-amber-200 rounded-lg p-5">
        <h3 className="font-bold text-amber-900 mb-2">안내사항</h3>
        <ul className="text-sm text-amber-800 space-y-1 list-disc list-inside">
          <li>무이자/부분무이자 혜택은 카드사 정책에 따라 매월 변경됩니다.</li>
          <li>일부 카드 및 법인카드는 혜택 적용이 제외될 수 있습니다.</li>
          <li>정확한 혜택은 사업자등록번호로 조회해 주세요.</li>
        </ul>
      </div>

      <div className="mt-6 text-center">
        <Button asChild size="lg">
          <Link href="/">우리 병원 무이자 혜택 조회하기</Link>
        </Button>
      </div>
    </div>
  );
}
