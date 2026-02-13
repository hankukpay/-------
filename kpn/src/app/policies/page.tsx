import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "서비스 이용약관 및 개인정보 정책",
  description:
    "서비스 이용약관, 개인정보 처리방침, 개인정보 수집·이용 동의, 광고성 정보 수신 동의를 확인할 수 있습니다.",
  alternates: {
    canonical: "/policies",
  },
};

export default function PoliciesPage() {
  return (
    <section className="mx-auto max-w-4xl rounded-[15px] border border-black/5 bg-white p-6 shadow-card sm:p-8 md:p-10">
      <h1 className="text-2xl font-bold text-primary">약관 및 정책 안내</h1>
      <p className="mt-3 text-sm text-[#6c757d]">
        아래 문서는 서비스 이용과 개인정보 처리에 관한 주요 내용을 안내합니다.
      </p>

      <div className="mt-8 space-y-8 text-sm leading-7 text-[#333]">
        <article id="service-terms" className="scroll-mt-24">
          <h2 className="text-lg font-bold text-[#222]">서비스 이용약관</h2>
          <p className="mt-3">
            본 약관은 주식회사 한국결제시스템(이하 ‘회사’)이 제공하는 결제 관련 정보 조회
            및 안내 서비스의 이용 조건과 절차, 회사와 이용자의 권리·의무를 정함을 목적으로
            합니다.
          </p>
          <p className="mt-2">
            회사는 서비스 운영상 필요 시 제공 내용을 변경할 수 있으며, 이용자는 관계 법령과
            본 약관을 준수하여 서비스를 이용해야 합니다. 이용자의 고의 또는 과실로 발생한
            손해에 대해서는 이용자가 책임을 부담합니다.
          </p>
        </article>

        <article id="privacy-policy" className="scroll-mt-24 border-t border-black/10 pt-8">
          <h2 className="text-lg font-bold text-[#222]">개인정보 처리방침</h2>
          <p className="mt-3">
            회사는 개인정보보호법 등 관련 법령을 준수하며, 서비스 제공을 위해 필요한 최소한의
            개인정보만 수집·이용합니다.
          </p>
          <p className="mt-2">
            수집된 정보는 서비스 제공, 고객 문의 응대, 서비스 품질 개선 목적으로 활용되며,
            보유기간이 경과하거나 처리 목적이 달성된 경우 지체 없이 파기합니다. 법령에 따라
            보존이 필요한 경우에는 해당 기간 동안 안전하게 보관합니다.
          </p>
        </article>

        <article id="privacy-consent" className="scroll-mt-24 border-t border-black/10 pt-8">
          <h2 className="text-lg font-bold text-[#222]">개인정보 수집·이용 동의</h2>
          <p className="mt-3">
            회사는 서비스 신청 및 상담을 위해 이름, 연락처, 이메일, 사업자 정보 등 필요한
            항목을 수집·이용할 수 있습니다.
          </p>
          <p className="mt-2">
            이용자는 개인정보 수집·이용 동의를 거부할 권리가 있으나, 거부 시 일부 서비스 이용
            또는 상담 제공이 제한될 수 있습니다.
          </p>
        </article>

        <article id="marketing-consent" className="scroll-mt-24 border-t border-black/10 pt-8">
          <h2 className="text-lg font-bold text-[#222]">광고성 정보 수신 동의</h2>
          <p className="mt-3">
            회사는 이벤트, 혜택, 신규 서비스 안내 등 광고성 정보를 문자, 이메일, 알림톡 등의
            방법으로 발송할 수 있습니다.
          </p>
          <p className="mt-2">
            광고성 정보 수신 동의는 선택 사항이며, 이용자는 언제든지 수신 거부를 요청할 수
            있습니다. 수신 거부 시에도 필수적인 서비스 안내는 별도로 제공될 수 있습니다.
          </p>
        </article>
      </div>
    </section>
  );
}
