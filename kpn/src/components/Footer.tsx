import Link from "next/link";
import { COMPANY_EMAIL, CURRENT_YEAR } from "@/lib/constants";

const POLICY_LINKS = [
  { id: "service-terms", label: "서비스 이용약관" },
  { id: "privacy-policy", label: "개인정보 처리방침" },
  { id: "privacy-consent", label: "개인정보 수집·이용 동의" },
  { id: "marketing-consent", label: "광고성 정보 수신 동의" },
];

export function Footer() {
  return (
    <footer className="mt-10 border-t bg-[#f2f2f2] px-4 py-10 text-[#555]">
      <div className="mx-auto w-full max-w-4xl">
        <nav
          aria-label="약관 및 정책"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#333]"
        >
          {POLICY_LINKS.map((policy) => (
            <Link
              key={policy.id}
              href={`/policies#${policy.id}`}
              className="hover:underline underline-offset-4"
            >
              {policy.label}
            </Link>
          ))}
        </nav>

        <address className="mt-4 not-italic text-sm leading-7">
          <p>상호명 : 주식회사 한국결제시스템 | 대표자명 : 박진수</p>
          <p>사업자번호 : 673-88-02973 | 통신판매번호 : 발급중</p>
          <p>소재지 : 서울시 강남구 테헤란로 132 한독빌딩 12층</p>
          <p>
            고객문의 :{" "}
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="text-[#333] hover:underline underline-offset-4"
            >
              {COMPANY_EMAIL}
            </a>
          </p>
        </address>

        <p className="mt-8 text-sm text-[#666]">
          &copy; {CURRENT_YEAR} 주식회사 한국결제시스템. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
