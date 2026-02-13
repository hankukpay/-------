"use server";

import { headers } from "next/headers";
import type { SalesLeadSubmitResult } from "@/lib/types";
import { salesLeadSchema } from "@/lib/validations";
import { env } from "@/lib/env";

/**
 * Submit sales lead form (for unregistered BRN users)
 * MOCK_MODE=true: Logs to console only
 * MOCK_MODE=false: Appends to Google Sheets sales_leads tab
 */
export async function submitSalesLeadAction(
  _prevState: SalesLeadSubmitResult | null,
  formData: FormData
): Promise<SalesLeadSubmitResult> {
  try {
    const rawData = {
      hospitalName: formData.get("hospitalName"),
      contactNumber: formData.get("contactNumber"),
      brn: formData.get("brn"),
    };

    // Validate with Zod
    const result = salesLeadSchema.safeParse(rawData);

    if (!result.success) {
      const issues = result.error.issues;
      const firstError = issues[0];
      return {
        status: "invalid_input",
        message: firstError?.message || "입력값을 확인해주세요.",
      };
    }

    const { hospitalName, contactNumber, brn } = result.data;

    // Send Slack notification (fire and forget)
    import("@/lib/slack").then(({ notifySalesLead }) =>
      notifySalesLead({ hospitalName, contactNumber, brn })
    );

    if (env.MOCK_MODE) {
      // Mock mode: just log to console
      console.info("[MOCK][Sales Lead Submission]", {
        timestamp: new Date().toISOString(),
        hospitalName,
        contactNumber,
        brn,
      });
      return { status: "success" };
    }

    // Production mode: append to Google Sheets
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const userAgent = headersList.get("user-agent") || "unknown";

    const { appendSalesLead } = await import("@/lib/kpnSheets");
    await appendSalesLead({
      hospitalName,
      contactNumber,
      brn,
      ip,
      userAgent,
    });

    return { status: "success" };
  } catch (error) {
    console.error("[submitSalesLeadAction] Unexpected error:", error);
    return {
      status: "error",
      message: "요청 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
    };
  }
}
