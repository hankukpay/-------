"use client";

import { useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { submitContactAction } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ContactSubmitResult } from "@/lib/types";
import { COMPANY_EMAIL } from "@/lib/constants";

export function ContactForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<
    ContactSubmitResult | null,
    FormData
  >(submitContactAction, null);

  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">("idle");

  const copyEmail = () => {
    navigator.clipboard
      .writeText(COMPANY_EMAIL)
      .then(() => {
        setCopyStatus("success");
        setTimeout(() => setCopyStatus("idle"), 3000);
      })
      .catch(() => {
        setCopyStatus("error");
        setTimeout(() => setCopyStatus("idle"), 3000);
      });
  };

  return (
    <div className="contact-form-card">
      {state?.status === "success" ? (
        <div className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <AlertTitle className="text-green-800">
              문의가 접수되었습니다
            </AlertTitle>
            <AlertDescription className="text-green-700">
              빠른 시일 내에 연락드리겠습니다. 감사합니다.
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.refresh()}
            className="w-full"
          >
            새 문의하기
          </Button>
        </div>
      ) : (
        <form action={formAction} className="space-y-4" aria-label="문의 양식">
          <div>
            <Label htmlFor="hospitalName" className="font-semibold">
              병원/의원명
            </Label>
            <Input
              id="hospitalName"
              name="hospitalName"
              placeholder="예: 한국내과"
              required
              disabled={isPending}
              className="mt-1"
              autoComplete="organization"
            />
          </div>

          <div>
            <Label htmlFor="contactNumber" className="font-semibold">
              연락처
            </Label>
            <Input
              id="contactNumber"
              name="contactNumber"
              type="tel"
              placeholder="010-0000-0000"
              required
              disabled={isPending}
              className="mt-1"
              autoComplete="tel"
              aria-describedby={
                state?.status === "invalid_input" ? "contact-error" : undefined
              }
            />
          </div>

          <div>
            <Label htmlFor="message" className="font-semibold">
              문의 내용
            </Label>
            <Textarea
              id="message"
              name="message"
              rows={4}
              placeholder="문의하실 내용을 자세히 적어주세요."
              required
              disabled={isPending}
              className="mt-1"
            />
          </div>

          {state?.status === "invalid_input" && (
            <Alert
              id="contact-error"
              variant="destructive"
              role="alert"
              aria-live="assertive"
            >
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          {state?.status === "error" && (
            <Alert variant="destructive" role="alert" aria-live="assertive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              aria-busy={isPending}
              className="w-full bg-primary hover:bg-[#004494]"
            >
              {isPending ? "전송중..." : "문의하기"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={copyEmail}
              className="w-full"
              aria-label={`이메일 주소 복사: ${COMPANY_EMAIL}`}
            >
              {copyStatus === "success"
                ? "✓ 복사되었습니다!"
                : copyStatus === "error"
                  ? `복사 실패 - ${COMPANY_EMAIL}`
                  : `이메일 주소 복사하기 (${COMPANY_EMAIL})`}
            </Button>
          </div>

          {copyStatus === "success" && (
            <div className="text-sm text-green-600 text-center" role="status" aria-live="polite">
              이메일 주소가 복사되었습니다. 메일함에서 붙여넣기(Ctrl+V)하여 문의해주세요.
            </div>
          )}

          <div className="contact-info-alert">
            <strong>ℹ️ 안내:</strong> &apos;문의하기&apos; 버튼을 누르면 문의가
            접수됩니다.
            <br />
            직접 메일을 보내시려면{" "}
            <strong>[이메일 주소 복사하기]</strong>를 눌러 이용해주세요.
          </div>
        </form>
      )}
    </div>
  );
}
