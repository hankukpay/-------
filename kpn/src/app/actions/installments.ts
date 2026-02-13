"use server";

import { validateBrn, normalizeBrn } from "@/lib/brn";
import { brnSchema, brnAllowlistSchema, installmentDataSchema } from "@/lib/validations";
import type { InstallmentSearchResult, BusinessStatusInfo } from "@/lib/types";
import { env } from "@/lib/env";
import { fetchBusinessStatus } from "@/lib/businessInfo";

/**
 * Search installments by BRN
 * MOCK_MODE=true: Uses local JSON mock data
 * MOCK_MODE=false: Fetches from Google Sheets
 */
export async function searchInstallmentsAction(
  _prevState: InstallmentSearchResult | null,
  formData: FormData
): Promise<InstallmentSearchResult> {
  try {
    const rawBrn = formData.get("brn");

    // Validate with Zod first (type check and format)
    const zodResult = brnSchema.safeParse(rawBrn);
    if (!zodResult.success) {
      // Send Slack notification (fire and forget)
      import("@/lib/slack").then(({ notifyInstallmentLookup }) =>
        notifyInstallmentLookup(String(rawBrn || ""), "invalid")
      );
      return {
        status: "invalid_input",
        message: zodResult.error.issues[0]?.message || "사업자등록번호를 입력해주세요.",
      };
    }

    // Validate BRN checksum
    const validation = validateBrn(zodResult.data);
    if (!validation.valid) {
      // Send Slack notification (fire and forget)
      import("@/lib/slack").then(({ notifyInstallmentLookup }) =>
        notifyInstallmentLookup(zodResult.data, "invalid")
      );
      return {
        status: "invalid_input",
        message: validation.error || "유효하지 않은 사업자등록번호입니다.",
      };
    }

    const normalized = normalizeBrn(zodResult.data);

    // Fetch business status in parallel (fire and forget if fails)
    const businessStatusPromise = fetchBusinessStatus(normalized).catch(() => null);

    if (env.MOCK_MODE) {
      // Mock mode: use local JSON files
      const brnAllowlistData = await import("@/../data/mock/brn_allowlist.json");
      const installmentsData = await import("@/../data/mock/installments.json");

      const brnAllowlist = brnAllowlistSchema.parse(brnAllowlistData.default);
      const installments = installmentDataSchema.parse(installmentsData.default);

      const isMember = brnAllowlist.brns.includes(normalized);
      const businessStatus = await businessStatusPromise;
      const businessInfo: BusinessStatusInfo = {
        brn: normalized,
        statusDesc: businessStatus?.statusDesc,
        taxType: businessStatus?.taxType,
      };

      if (!isMember) {
        return { status: "not_member", businessInfo };
      }

      return {
        status: "success",
        monthLabel: installments.month,
        rows: installments.rows,
        businessInfo,
      };
    }

    // Production mode: use Google Sheets
    const { isBrnAllowed, getInstallments } = await import("@/lib/kpnSheets");

    const [{ allowed, stale: allowlistStale }, businessStatus] = await Promise.all([
      isBrnAllowed(normalized),
      businessStatusPromise,
    ]);

    const businessInfo: BusinessStatusInfo = {
      brn: normalized,
      statusDesc: businessStatus?.statusDesc,
      taxType: businessStatus?.taxType,
    };

    if (!allowed) {
      // Send Slack notification (fire and forget)
      import("@/lib/slack").then(({ notifyInstallmentLookup }) =>
        notifyInstallmentLookup(normalized, "not_member")
      );
      return { status: "not_member", businessInfo };
    }

    // Send Slack notification (fire and forget)
    import("@/lib/slack").then(({ notifyInstallmentLookup }) =>
      notifyInstallmentLookup(normalized, "success")
    );

    const { data: installments, stale: installmentsStale } = await getInstallments();

    return {
      status: "success",
      monthLabel: installments.month,
      rows: installments.rows,
      stale: allowlistStale || installmentsStale,
      businessInfo,
    };
  } catch (error) {
    console.error("[searchInstallmentsAction] Unexpected error:", error);
    return {
      status: "error",
      message: "조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
    };
  }
}
