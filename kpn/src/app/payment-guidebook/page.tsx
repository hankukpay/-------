import type { Metadata } from "next";
import Link from "next/link";
import { env } from "@/lib/env";
import { SUPPORT_PHONE } from "@/lib/constants";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PAGE_TITLE = "[Special Report] 2026 개원가 결제 마스터 가이드북";
const PAGE_DESCRIPTION =
  "성공적인 개원을 위한 '실패 없는 결제 인프라 구축의 모든 것'. 단말기 트렌드, VAN/대리점 구조, 수수료·환급, QR/NFC/페이, 행정 리스크, 하드웨어 선택까지 실무 관점으로 정리했습니다.";

const feeTableRows = [
  { type: "영세 가맹점", revenue: "3억 이하", credit: "0.4%", debit: "0.15%" },
  { type: "중소1 가맹점", revenue: "3억 ~ 5억", credit: "1.00%", debit: "0.75%" },
  { type: "중소2 가맹점", revenue: "5억 ~ 10억", credit: "1.15%", debit: "0.90%" },
  { type: "중소3 가맹점", revenue: "10억 ~ 30억", credit: "1.45%", debit: "1.15%" },
  { type: "일반 가맹점", revenue: "30억 초과", credit: "2.2~2.3%", debit: "1.5%" },
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "./",
    images: [
      {
        url: `${env.SITE_URL}/images/og/payment-guidebook.png`,
        width: 1200,
        height: 630,
        alt: "2026 개원가 결제 마스터 가이드북",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`${env.SITE_URL}/images/og/payment-guidebook.png`],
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
      name: "개원가 결제 마스터 가이드",
      item: `${env.SITE_URL}/payment-guidebook`,
    },
  ],
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  inLanguage: "ko-KR",
  mainEntityOfPage: `${env.SITE_URL}/payment-guidebook`,
  publisher: {
    "@type": "Organization",
    name: "한국결제시스템",
    url: env.SITE_URL,
  },
};

function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}

function SectionNumber({ num }: { num: number }) {
  return (
    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-700 text-white text-lg font-bold shadow-md mr-3 flex-shrink-0">
      {num}
    </span>
  );
}

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-2">
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mt-0.5">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </span>
      <span className="text-gray-700 leading-relaxed">{children}</span>
    </li>
  );
}

function InfoBox({
  type,
  title,
  children,
}: {
  type: "info" | "warning" | "tip";
  title: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: {
      bg: "bg-gradient-to-r from-blue-50 to-indigo-50",
      border: "border-l-4 border-blue-500",
      icon: "💡",
      titleColor: "text-blue-800",
      textColor: "text-blue-900",
    },
    warning: {
      bg: "bg-gradient-to-r from-amber-50 to-orange-50",
      border: "border-l-4 border-amber-500",
      icon: "⚠️",
      titleColor: "text-amber-800",
      textColor: "text-amber-900",
    },
    tip: {
      bg: "bg-gradient-to-r from-emerald-50 to-teal-50",
      border: "border-l-4 border-emerald-500",
      icon: "✨",
      titleColor: "text-emerald-800",
      textColor: "text-emerald-900",
    },
  };
  const s = styles[type];

  return (
    <div className={`${s.bg} ${s.border} rounded-r-xl p-5 mt-6`}>
      <p className={`font-bold ${s.titleColor} flex items-center gap-2 mb-2`}>
        <span>{s.icon}</span>
        {title}
      </p>
      <div className={`${s.textColor} leading-relaxed`}>{children}</div>
    </div>
  );
}

export default function PaymentGuidebookPage() {
  const consultPhones = [SUPPORT_PHONE, "010-9216-8878"];

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-blue-600 to-indigo-700 p-8 sm:p-12 rounded-2xl shadow-xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iNCIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative">
          <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 text-sm font-semibold mb-4">
            Special Report 2026
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
            개원가 결제
            <br className="sm:hidden" />
            <span className="text-blue-200"> 마스터 가이드북</span>
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl leading-relaxed">
            성공적인 개원을 위한{" "}
            <strong className="text-white">&ldquo;실패 없는 결제 인프라 구축의 모든 것&rdquo;</strong>
          </p>
        </div>
      </section>

      {/* Section 1 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={1} />
          결제 시장의 현주소: 요즘 대세 단말기는?
        </h2>
        <p className="text-gray-600 mb-6 text-lg leading-relaxed">
          최근 병/의원에서도 세련된 디자인의 <strong className="text-gray-800">토스(Toss)</strong>와{" "}
          <strong className="text-gray-800">네이버(Naver)</strong> 단말기가 많이 보입니다.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🟢</span>
              <h3 className="font-bold text-gray-900">네이버 단말기</h3>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              디자인은 훌륭하나 출시 초기라 업데이트가 잦고 간혹 연동 오류가 보고됩니다.
              안정성이 중요한 병원에서는 신중한 선택이 필요합니다.
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🔵</span>
              <h3 className="font-bold text-gray-900">토스 단말기</h3>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              초기에는 시행착오가 있었으나, 현재는 안정화되어 많은 병원에서 사용 중입니다.
            </p>
          </div>
        </div>

        <InfoBox type="info" title="핵심 체크">
          디자인도 중요하지만, 병원은 <strong>CRM(전자차트)과의 연동</strong>이 생명입니다.
          차트와 따로 노는 단말기는 원무과 업무를 두 배로 늘립니다.
          반드시 <strong>&ldquo;병/의원 전문&rdquo; 업체</strong>를 선택해야 하는 이유입니다.
        </InfoBox>
      </section>

      {/* Section 2 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={2} />
          카드단말기 구조와 수익의 흐름
        </h2>
        <p className="text-gray-600 mb-6 text-lg leading-relaxed">
          카드 결제 세상은 휴대폰 생태계와 매우 비슷합니다. 원장님이 내시는 카드 수수료가 어떻게 분배되는지 알면 대리점의 역할을 더 잘 이해할 수 있습니다.
        </p>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">A</span>
              역할 비유: 통신사 vs 대리점
            </h3>
            <ul className="space-y-1">
              <CheckItem>
                <strong>VAN사 (통신사):</strong> SKT, KT처럼 실제 결제 데이터를 카드사로 안전하게 전송하는 대형 인프라 기관
              </CheckItem>
              <CheckItem>
                <strong>VAN 대리점 (대리점/판매점):</strong> 원장님을 직접 만나 기기를 설치하고, 고장 나면 달려오고, 가맹점 신청을 대신해 주는 실무 파트너
              </CheckItem>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">B</span>
              수수료는 어떻게 흐르는가?
            </h3>
            <div className="flex flex-col sm:flex-row items-stretch gap-3">
              {[
                { label: "카드사", desc: "카드 수수료 수취", color: "from-red-500 to-rose-600" },
                { label: "VAN사", desc: "중개 수수료 수취", color: "from-amber-500 to-orange-600" },
                { label: "VAN 대리점", desc: "관리 수수료 배분", color: "from-emerald-500 to-green-600" },
              ].map((item, i) => (
                <div key={item.label} className="flex-1 flex items-center gap-2">
                  <div className={`flex-1 bg-gradient-to-r ${item.color} text-white rounded-xl p-4 text-center`}>
                    <div className="font-bold text-lg">{item.label}</div>
                    <div className="text-sm opacity-90">{item.desc}</div>
                  </div>
                  {i < 2 && (
                    <span className="text-gray-300 text-2xl hidden sm:block">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 - Fee Table */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={3} />
          돈이 되는 수수료와 환급금 이야기
        </h2>

        <div className="rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100">
                <TableHead className="font-bold text-gray-800 py-4">구분</TableHead>
                <TableHead className="font-bold text-gray-800">연매출 구간</TableHead>
                <TableHead className="font-bold text-primary">신용카드</TableHead>
                <TableHead className="font-bold text-emerald-700">체크카드</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {feeTableRows.map((row, i) => (
                <TableRow key={row.type} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <TableCell className="font-semibold text-gray-800 py-3.5">{row.type}</TableCell>
                  <TableCell className="text-gray-600">{row.revenue}</TableCell>
                  <TableCell className="text-primary font-semibold">{row.credit}</TableCell>
                  <TableCell className="text-emerald-700 font-semibold">{row.debit}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <InfoBox type="warning" title="환급 제도 안내">
          신규 개원 시에는 일반 수수료가 적용되나, <strong>6개월 뒤 매출 규모 확인 후 차액을 전액 환급</strong>받을 수 있습니다.
        </InfoBox>
      </section>

      {/* Section 4 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={4} />
          결제 방식의 모든 것 (QR, NFC, 페이)
        </h2>
        <ul className="space-y-1">
          <CheckItem>
            <strong>국내 간편결제:</strong> 환자의 바코드를 찍는 CPM 방식이 보안성과 승인 성공률이 훨씬 높습니다.
          </CheckItem>
          <CheckItem>
            <strong>해외 간편 결제:</strong> 업체(매입사) 계약에 따라 수수료 차이가 크므로 반드시 전문가와 상의해야 합니다.
          </CheckItem>
        </ul>
      </section>

      {/* Section 5 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={5} />
          실무자가 알아야 할 &ldquo;특수 결제&rdquo;와 행정 리스크
        </h2>
        <div className="space-y-4">
          {[
            {
              icon: "🔄",
              title: "특수 취소",
              desc: "고액 결제 부분 취소 등은 가상계좌를 통한 복잡한 처리가 필요할 수 있습니다.",
            },
            {
              icon: "🧾",
              title: "현금영수증",
              desc: "10만 원 이상 무기명 자진발급(010-000-1234) 누락 시 최대 50% 과태료가 발생합니다.",
              warning: true,
            },
            {
              icon: "⚖️",
              title: "PG 리베이트",
              desc: "법적 위반 소지가 높으므로 투명한 VAN 정산 방식을 권장합니다.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className={`flex gap-4 p-4 rounded-xl ${item.warning ? "bg-red-50 border border-red-100" : "bg-gray-50"}`}
            >
              <span className="text-2xl">{item.icon}</span>
              <div>
                <h3 className={`font-bold ${item.warning ? "text-red-800" : "text-gray-800"}`}>{item.title}</h3>
                <p className={`text-sm ${item.warning ? "text-red-700" : "text-gray-600"}`}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={6} />
          주의하세요! VAN과 OFF PG의 차이
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-lg">✓</span>
              <h3 className="font-bold text-green-800 text-lg">VAN (정석)</h3>
            </div>
            <p className="text-green-700">보안이 강력하고 세무 처리가 명확합니다.</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-5 border border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-lg">!</span>
              <h3 className="font-bold text-red-800 text-lg">OFF PG (대행)</h3>
            </div>
            <p className="text-red-700">
              정산 오류 시 책임 소재가 불분명할 수 있어 주의가 필요합니다.
              <br />
              신용카드발행 세액공제 가능여부 확인.
              <br />
              의료비 세액공제 가능여부 확인.
            </p>
          </div>
        </div>
      </section>

      {/* Section 7 */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={7} />
          하드웨어 선택 가이드
        </h2>
        <ul className="space-y-1">
          <CheckItem>
            <strong>멀티패드:</strong> 애플페이(NFC), QR 결제가 지원되는 최신형 모델이 2026년의 표준입니다.
          </CheckItem>
          <CheckItem>
            <strong>유선 vs 무선:</strong> 이동 결제가 필요할 경우 무선 단말기를 선택하되 통신료를 확인하세요.
          </CheckItem>
        </ul>
      </section>

      {/* Section 8 - Services */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 sm:p-8 rounded-2xl shadow-xl text-white">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold mb-6">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 text-white text-lg font-bold mr-3 flex-shrink-0">
            8
          </span>
          한국결제시스템만의 &ldquo;초격차&rdquo; 서비스
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { icon: "📊", title: "카카오톡 매출 리포트", desc: "매일 아침 매출 현황 발송" },
            { icon: "💳", title: "무이자 할부 정보망", desc: "실시간 무이자 혜택 확인 사이트 운영" },
            { icon: "📋", title: "전문 세무 지원", desc: "상주 고문 회계사의 원활한 세무 처리 자문" },
            { icon: "🔗", title: "닥터팔레트 공식 연동", desc: "행정 업무 시간을 혁신적으로 단축" },
          ].map((item) => (
            <div key={item.title} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="text-sm text-indigo-100">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 9 - Closing */}
      <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="flex items-center text-xl sm:text-2xl font-bold text-gray-900 mb-5">
          <SectionNumber num={9} />
          마무리하며
        </h2>
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>
            원장님, 개원을 준비하며 마주하시는 수만 가지 선택지 중에 &ldquo;결제 단말기&rdquo;는
            어쩌면 아주 작은 부분처럼 보일지도 모릅니다. 하지만 현장에서 수많은 병원을
            지켜본 저희는 알고 있습니다.
          </p>
          <p className="text-lg">
            단말기는 병원의 <strong className="text-primary">&ldquo;첫인상&rdquo;이자 &ldquo;마지막 인사&rdquo;</strong>입니다.
            환자가 진료를 마치고 병원 문을 나서기 전, 마지막으로 원장님의 서비스를 경험하는
            순간이 바로 결제이기 때문입니다.
          </p>
          <p>
            결제 시스템은 한 번 도입하면 좀처럼 바꾸기 어렵습니다. 단순히 기계를 바꾸는
            문제가 아니라, 9개 카드사의 가맹 정보, 복잡하게 얽힌 EMR(전자차트) 연동,
            그리고 원무과 직원들의 숙련도까지 모두 다시 시작해야 하기 때문입니다.
          </p>
          <p className="font-medium text-gray-800">
            그래서 첫 단추를 어떤 파트너와 함께 꿰느냐가 원장님의 향후 10년 경영의 평안함을 결정합니다.
          </p>

          <blockquote className="my-6 py-4 px-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-primary rounded-r-xl">
            <p className="text-xl font-medium text-primary italic">
              &ldquo;혼자 가면 빨리 가고, 함께 가면 멀리 간다&rdquo;
            </p>
          </blockquote>

          <p className="text-gray-600">
            원장님께서 진료실에서 오직 환자의 건강에만 집중하실 수 있도록, 저희
            한국결제시스템이 보이지 않는 곳에서 원장님의 든든한 경영 파트너가 되어 함께
            걷겠습니다. 원장님의 소중한 첫 출발을 진심으로 축하드립니다.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-primary to-blue-700 p-8 sm:p-10 rounded-2xl shadow-xl text-center">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iNCIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            전화상담
          </h3>
          <p className="text-blue-100 mb-6 text-lg">
            결제 인프라 구축/연동/정산까지, 상황에 맞게 안내드릴게요.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            {consultPhones.map((phone) => (
              <a
                key={phone}
                href={toTelHref(phone)}
                className="inline-flex items-center justify-center gap-2 bg-white text-primary font-bold text-xl px-8 py-4 rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {phone}
              </a>
            ))}
          </div>

          <p className="text-sm text-blue-200">
            온라인 문의는{" "}
            <Link href="/contact" className="underline font-semibold text-white hover:text-blue-100">
              고객센터
            </Link>
            에서 남겨주세요.
          </p>
        </div>
      </section>
    </div>
  );
}
