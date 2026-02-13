"use server";

import { headers } from "next/headers";
import type { ContactSubmitResult } from "@/lib/types";
import { contactFormSchema } from "@/lib/validations";
import { env } from "@/lib/env";

/**
 * Submit contact form
 * MOCK_MODE=true: Logs to console only
 * MOCK_MODE=false: Appends to Google Sheets inquiries tab
 */
export async function submitContactAction(
  _prevState: ContactSubmitResult | null,
  formData: FormData
): Promise<ContactSubmitResult> {
  try {
    const rawData = {
      hospitalName: formData.get("hospitalName"),
      contactNumber: formData.get("contactNumber"),
      message: formData.get("message"),
    };

    // Validate with Zod
    const result = contactFormSchema.safeParse(rawData);

    if (!result.success) {
      const issues = result.error.issues;
      const firstError = issues[0];
      return {
        status: "invalid_input",
        message: firstError?.message || "입력값을 확인해주세요.",
      };
    }

    const { hospitalName, contactNumber, message } = result.data;

    // Send Slack notification (fire and forget)
    import("@/lib/slack").then(({ notifyContactInquiry }) =>
      notifyContactInquiry({ hospitalName, contactNumber, message })
    );

    if (env.MOCK_MODE) {
      // Mock mode: just log to console
      console.info("[MOCK][Contact Form Submission]", {
        timestamp: new Date().toISOString(),
        hospitalName,
        contactNumber,
        message,
      });
      return { status: "success" };
    }

    // Production mode: append to Google Sheets
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const userAgent = headersList.get("user-agent") || "unknown";

    const { appendInquiry } = await import("@/lib/kpnSheets");
    await appendInquiry({
      hospitalName,
      contactNumber,
      message,
      ip,
      userAgent,
    });

    return { status: "success" };
  } catch (error) {
    console.error("[submitContactAction] Unexpected error:", error);
    return {
      status: "error",
      message: "문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
    };
  }
}
