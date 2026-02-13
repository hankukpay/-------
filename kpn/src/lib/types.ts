// Business info from public data portal
export interface BusinessStatusInfo {
  brn: string;
  statusDesc?: string; // 계속사업자, 휴업자, 폐업자
  taxType?: string; // 과세유형
}

// Server Action Response Types
export type InstallmentSearchResult =
  | {
      status: "success";
      monthLabel: string;
      rows: Array<{ cardCompany: string; terms: string }>;
      stale?: boolean;
      businessInfo?: BusinessStatusInfo;
    }
  | { status: "not_member"; businessInfo?: BusinessStatusInfo }
  | { status: "invalid_input"; message: string }
  | { status: "error"; message: string };

export type ContactSubmitResult =
  | { status: "success" }
  | { status: "invalid_input"; message: string }
  | { status: "error"; message: string };

export type SalesLeadSubmitResult =
  | { status: "success" }
  | { status: "invalid_input"; message: string }
  | { status: "error"; message: string };

