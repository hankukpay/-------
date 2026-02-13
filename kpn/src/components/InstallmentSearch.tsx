"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { searchInstallmentsAction } from "@/app/actions/installments";
import { submitSalesLeadAction } from "@/app/actions/salesLead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InstallmentSearchResult, SalesLeadSubmitResult } from "@/lib/types";

export function InstallmentSearch({ mockMode = false }: { mockMode?: boolean }) {
  const [state, formAction, isPending] = useActionState<
    InstallmentSearchResult | null,
    FormData
  >(searchInstallmentsAction, null);

  const [leadState, leadFormAction, isLeadPending] = useActionState<
    SalesLeadSubmitResult | null,
    FormData
  >(submitSalesLeadAction, null);

  const [lastSearchedBrn, setLastSearchedBrn] = useState("");
  const brnInputRef = useRef<HTMLInputElement>(null);

  const showMockHint = mockMode;
  const showDevMockHint = showMockHint && process.env.NODE_ENV !== "production";

  useEffect(() => {
    const cleanup = () => document.body.classList.remove("kpn-print-installments");
    window.addEventListener("afterprint", cleanup);
    return () => {
      window.removeEventListener("afterprint", cleanup);
      cleanup();
    };
  }, []);

  // Track the last searched BRN for sales lead form
  const handleSearchSubmit = (formData: FormData) => {
    const brn = formData.get("brn")?.toString() || "";
    setLastSearchedBrn(brn);
    formAction(formData);
  };

  const handlePrint = () => {
    document.body.classList.add("kpn-print-installments");
    window.print();
  };

  return (
    <div className="bg-white p-5 sm:p-8 md:p-10 rounded-[15px] shadow-card text-center max-w-[700px] mx-auto border border-black/5">
      <div className="mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-primary mb-2">
          🏥 의원·치과·한의원 무이자 혜택 조회
        </h2>
        <p className="text-[#6c757d]">
          사업자등록번호를 입력하여 우리 병원의 이번 달 무이자 혜택을 확인하세요.
        </p>
        <p className="text-sm text-amber-700 mt-1">
          ⚠️ 주의: 우리카드 미등록 가맹점은 우리카드 무이자 할부가 제한됩니다.
        </p>
        <p className="text-sm text-[#999] mt-1">
          <Link href="/installments" className="hover:text-primary hover:underline">
            카드사별 고객센터 안내 →
          </Link>
        </p>
        {showMockHint && (
          <p className="text-sm text-amber-700 mt-2">
            {showDevMockHint
              ? "* 현재는 Mock 데이터로 동작합니다. 테스트용 사업자등록번호: 1234567891"
              : "* 현재는 테스트(모의) 데이터로 동작 중입니다."}
          </p>
        )}
      </div>

      <form action={handleSearchSubmit} className="flex gap-0 mb-4" role="search">
        <label htmlFor="brn-input" className="sr-only">
          사업자등록번호
        </label>
        <Input
          ref={brnInputRef}
          id="brn-input"
          name="brn"
          type="text"
          placeholder="사업자번호 10자리 입력 (- 제외)"
          maxLength={12}
          className="flex-1 text-lg h-12 rounded-r-none border-r-0"
          disabled={isPending}
          aria-describedby={
            state?.status === "invalid_input" || state?.status === "error"
              ? "search-error"
              : undefined
          }
          aria-invalid={
            state?.status === "invalid_input" || state?.status === "error"
          }
        />
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          aria-busy={isPending}
          className="rounded-l-none bg-primary hover:bg-[#004494] h-12 px-8"
        >
          {isPending ? "조회중..." : "조회하기"}
        </Button>
      </form>
      <div className="mb-4 rounded-3xl border border-[#cfe0f5] bg-[#eef5ff] px-6 py-5 text-left text-sm sm:text-base text-primary">
        <p className="mb-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#dceafe] px-3 py-1 text-sm font-bold text-primary">
            <span aria-hidden="true">📢</span>
            공지사항
          </span>
        </p>
        <p className="font-bold">
          1. 지인소개 이벤트(~2/28까지) - 상품권 5만원 증정 -&gt; 010-8251-4987
        </p>
        <p className="mt-2 font-bold">
          <a
            href="https://iamsiljang.com/signup?coupon=WELCOME01"
            className="underline decoration-1 underline-offset-2 hover:text-[#004494]"
          >
            2. 아이엠실장 첫 방문 이벤트 - 1개월 무료 쿠폰 증정 &lt;- 실장님들 클릭하기
          </a>
        </p>
      </div>

      {/* Error messages */}
      {state?.status === "invalid_input" && (
        <Alert
          id="search-error"
          variant="destructive"
          className="text-left mt-4"
          role="alert"
          aria-live="assertive"
        >
          <AlertTitle>입력 오류</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {state?.status === "error" && (
        <Alert
          id="search-error"
          variant="destructive"
          className="text-left mt-4"
          role="alert"
          aria-live="assertive"
        >
          <AlertTitle>오류 발생</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {/* Not member - Sales Lead Form */}
      {state?.status === "not_member" && (
        <div
          className="mt-8 rounded-xl border border-blue-100 bg-gradient-to-b from-blue-50 to-white overflow-hidden"
          role="region"
          aria-live="polite"
        >
          {leadState?.status === "success" ? (
            <div className="text-center py-10 px-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h4 className="font-bold mb-2 text-xl text-gray-800">
                요청이 접수되었습니다
              </h4>
              <p className="text-[#6c757d]">
                담당자가 확인 후 빠르게 연락드리겠습니다.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 px-6 py-5 border-b border-blue-100">
                <h4 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                  <span>📋</span>
                  <span>등록되지 않은 사업자번호입니다</span>
                </h4>
                <p className="text-[#6c757d] text-sm mt-1 flex items-center gap-2">
                  <span className="invisible">📋</span>
                  <span>무이자 할부 직접 조회는 가맹점 전용 서비스입니다.</span>
                </p>
              </div>

              <div className="p-6">
                <p className="text-gray-700 mb-4 text-left">
                  <span className="text-primary">💡</span>{" "}
                  연락처를 남겨주시면 <strong>담당자가 조회 결과를 안내</strong>해 드립니다.
                </p>

                <form action={leadFormAction}>
                  <input type="hidden" name="brn" value={lastSearchedBrn} />
                  <div className="flex flex-col sm:flex-row gap-2 mb-3">
                    <Input
                      id="hospital-name"
                      name="hospitalName"
                      type="text"
                      placeholder="병원/의원명"
                      className="h-11 sm:flex-1"
                      disabled={isLeadPending}
                      required
                      aria-label="병원/의원명"
                    />
                    <Input
                      id="contact-number"
                      name="contactNumber"
                      type="tel"
                      placeholder="연락처"
                      className="h-11 sm:flex-1"
                      disabled={isLeadPending}
                      required
                      aria-label="연락처"
                    />
                    <Button
                      type="submit"
                      disabled={isLeadPending}
                      className="bg-primary hover:bg-[#004494] h-11 px-6 whitespace-nowrap"
                    >
                      {isLeadPending ? "접수중..." : "안내 받기"}
                    </Button>
                  </div>

                  {(leadState?.status === "invalid_input" || leadState?.status === "error") && (
                    <Alert variant="destructive" className="mb-3">
                      <AlertDescription>{leadState.message}</AlertDescription>
                    </Alert>
                  )}
                </form>

                <p className="text-xs text-[#999]">
                  담당자가 곧 연락드릴게요
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Success result */}
      {state?.status === "success" && (
        <div className="kpn-print-area mt-8 text-left" role="region" aria-live="polite">
          {/* Print-only header */}
          <div className="kpn-print-only">
            <div className="kpn-print-header">
              <h1>한국결제시스템</h1>
              <p>병/의원 맞춤형 결제 솔루션</p>
            </div>
          </div>

          {/* Business info header */}
          {state.businessInfo && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 kpn-print-business-info">
              <p className="text-sm text-gray-600">
                사업자등록번호{" "}
                <span className="font-bold text-gray-900">
                  {state.businessInfo.brn.replace(/(\d{3})(\d{2})(\d{5})/, "$1-$2-$3")}
                </span>
                {state.businessInfo.statusDesc && (
                  <span className="ml-2 text-primary">({state.businessInfo.statusDesc})</span>
                )}
              </p>
              <p className="text-base font-medium text-gray-800 mt-1">
                위 사업장의 이번 달 무이자 혜택입니다.
              </p>
            </div>
          )}

          <div className="flex justify-between items-end mb-3">
            <h4 className="text-lg font-bold mb-0">
              📅 {state.monthLabel.replace("-", "년 ")}월 신용카드 무이자 할부
              안내
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="kpn-no-print text-[#6c757d] border-[#6c757d]"
            >
              🖨️ 결과 인쇄
            </Button>
          </div>

          {state.stale && (
            <Alert className="kpn-no-print mb-4">
              <AlertDescription>
                캐시된 데이터입니다. 최신 정보와 다를 수 있습니다.
              </AlertDescription>
            </Alert>
          )}

          <div className="overflow-x-auto">
            <Table className="border" aria-label="무이자 할부 혜택 목록">
              <TableHeader>
                <TableRow className="bg-[#f8f9fa]">
                  <TableHead scope="col" className="w-[30%] text-center font-bold border">
                    카드사
                  </TableHead>
                  <TableHead scope="col" className="text-center font-bold border">
                    무이자 혜택 상세
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.rows.map((row, index) => (
                  <TableRow key={index} className="hover:bg-[#f8f9fa]">
                    <TableCell className="font-bold bg-[#f8f9fa] border">
                      {row.cardCompany}
                    </TableCell>
                    <TableCell className="border">{row.terms}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <p className="text-sm text-[#6c757d] mt-2 text-right kpn-print-disclaimer">
            * 본 혜택은 카드사 정책에 따라 예고 없이 변경될 수 있습니다.
          </p>

          {/* Print-only footer */}
          <div className="kpn-print-only">
            <div className="kpn-print-footer">
              <p className="kpn-print-date">
                조회일: {new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}
              </p>
              <div className="kpn-print-contact">
                <p>기술지원: 010-8251-4987 | hankukpay.com</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
