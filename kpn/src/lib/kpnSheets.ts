/**
 * KPN-specific Google Sheets operations with caching and fallback
 */

import { unstable_cache } from "next/cache";
import { fetchSheetRange, appendToSheet } from "./googleSheets";
import {
  setLastKnownGood,
  getLastKnownGood,
  CACHE_KEYS,
} from "./lastKnownGoodCache";
import { env } from "./env";

// Types
interface AllowlistData {
  brns: string[];
}

interface InstallmentsData {
  month: string;
  rows: Array<{ cardCompany: string; terms: string }>;
}

interface FetchResult<T> {
  data: T;
  stale: boolean;
}

interface InquiryData {
  hospitalName: string;
  contactNumber: string;
  message: string;
  ip: string;
  userAgent: string;
}

interface SalesLeadData {
  hospitalName: string;
  contactNumber: string;
  brn: string;
  ip: string;
  userAgent: string;
}

function normalizeCell(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  return String(value).trim();
}

function normalizeMonth(value: unknown): string | null {
  const raw = normalizeCell(value);
  if (!raw) return null;

  const match = raw.match(/^(\d{4})\D*(\d{1,2})/);
  if (!match) return null;

  const year = match[1];
  const month = match[2].padStart(2, "0");
  return `${year}-${month}`;
}

// Sheet ranges
const RANGES = {
  ALLOWLIST: "allowlist!A2:C",
  INSTALLMENTS: "installments!A2:C",
  INQUIRIES: "inquiries!A:F",
  SALES_LEADS: "sales_leads!A:F",
} as const;

/**
 * Parse allowlist sheet data
 * Expected format: brn | active | note
 */
function parseAllowlistData(rows: string[][]): AllowlistData {
  const brns: string[] = [];

  for (const row of rows) {
    const [brn, active] = row;
    // Only include active BRNs (TRUE/true/1)
    if (brn && ["TRUE", "true", "1"].includes(active?.toUpperCase?.() ?? "")) {
      brns.push(brn.replace(/[^0-9]/g, ""));
    }
  }

  return { brns };
}

/**
 * Parse installments sheet data
 * Expected format: month | cardCompany | terms
 */
function parseInstallmentsData(rows: string[][]): InstallmentsData {
  const currentMonth = getCurrentMonth();
  const matchingRows: Array<{ cardCompany: string; terms: string }> = [];
  let monthLabel = currentMonth;

  for (const row of rows) {
    const normalized = normalizeMonth(row[0]);
    const cardCompany = normalizeCell(row[1]);
    const terms = normalizeCell(row[2]);

    if (normalized === currentMonth && cardCompany && terms) {
      matchingRows.push({ cardCompany, terms });
      monthLabel = normalized;
    }
  }

  return {
    month: monthLabel,
    rows: matchingRows,
  };
}

/**
 * Get current month in YYYY-MM format
 */
function getCurrentMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Internal function to fetch allowlist from Sheets
 */
async function fetchAllowlistInternal(): Promise<AllowlistData> {
  const rows = await fetchSheetRange(RANGES.ALLOWLIST);
  const data = parseAllowlistData(rows);
  setLastKnownGood(CACHE_KEYS.ALLOWLIST, data);
  return data;
}

/**
 * Get allowlist with caching (TTL from env)
 * Falls back to last-known-good cache on error
 */
export async function getAllowlist(): Promise<FetchResult<AllowlistData>> {
  const cachedFetch = unstable_cache(
    fetchAllowlistInternal,
    ["kpn-allowlist"],
    {
      revalidate: env.SHEETS_CACHE_TTL_SECONDS,
      tags: ["allowlist"],
    }
  );

  try {
    const data = await cachedFetch();
    return { data, stale: false };
  } catch (error) {
    console.error("[getAllowlist] Failed to fetch from Sheets:", error);

    const fallback = getLastKnownGood<AllowlistData>(CACHE_KEYS.ALLOWLIST);
    if (fallback) {
      console.warn("[getAllowlist] Using last-known-good fallback");
      return { data: fallback, stale: true };
    }

    // No fallback available - return empty allowlist
    console.error("[getAllowlist] No fallback available");
    return { data: { brns: [] }, stale: true };
  }
}

/**
 * Check if a BRN is in the allowlist
 */
export async function isBrnAllowed(
  brn: string
): Promise<{ allowed: boolean; stale: boolean }> {
  const { data, stale } = await getAllowlist();
  const normalizedBrn = brn.replace(/[^0-9]/g, "");
  const allowed = data.brns.includes(normalizedBrn);
  return { allowed, stale };
}

/**
 * Internal function to fetch installments from Sheets
 */
async function fetchInstallmentsInternal(): Promise<InstallmentsData> {
  const currentMonth = getCurrentMonth();

  if (env.SHEETS_DEBUG) {
    console.info("[Sheets][Installments] Fetch start", {
      range: RANGES.INSTALLMENTS,
      currentMonth,
    });
  }

  const rows = await fetchSheetRange(RANGES.INSTALLMENTS);

  if (env.SHEETS_DEBUG) {
    const sampleRows = rows.slice(0, 5);
    const sampleMonths = sampleRows.map((row) => normalizeMonth(row[0]));

    console.info("[Sheets][Installments] Fetch success", {
      range: RANGES.INSTALLMENTS,
      rowCount: rows.length,
      sampleMonths,
      sampleRows,
    });
  }

  const data = parseInstallmentsData(rows);

  if (env.SHEETS_DEBUG) {
    if (data.rows.length === 0) {
      const uniqueMonths = Array.from(
        new Set(rows.map((row) => normalizeMonth(row[0])).filter(Boolean))
      ).slice(0, 12);

      console.warn("[Sheets][Installments] No matches for currentMonth", {
        currentMonth,
        uniqueMonths,
        rowCount: rows.length,
      });
    }

    console.info("[Sheets][Installments] Parse result", {
      currentMonth,
      monthLabel: data.month,
      matchCount: data.rows.length,
    });
  }

  setLastKnownGood(CACHE_KEYS.INSTALLMENTS, data);
  return data;
}

/**
 * Get installments with caching (TTL from env)
 * Falls back to last-known-good cache on error
 */
export async function getInstallments(): Promise<FetchResult<InstallmentsData>> {
  const cachedFetch = unstable_cache(
    fetchInstallmentsInternal,
    ["kpn-installments", getCurrentMonth()],
    {
      revalidate: env.SHEETS_CACHE_TTL_SECONDS,
      tags: ["installments"],
    }
  );

  try {
    const data = await cachedFetch();

    if (env.SHEETS_DEBUG) {
      console.info("[Sheets][Installments] Served", {
        monthLabel: data.month,
        rowCount: data.rows.length,
        note: "Result may be cached (unstable_cache).",
      });
    }

    return { data, stale: false };
  } catch (error) {
    console.error("[getInstallments] Failed to fetch from Sheets:", error);

    const fallback = getLastKnownGood<InstallmentsData>(CACHE_KEYS.INSTALLMENTS);
    if (fallback) {
      console.warn("[getInstallments] Using last-known-good fallback");
      return { data: fallback, stale: true };
    }

    // No fallback available - return empty data
    console.error("[getInstallments] No fallback available");
    return { data: { month: getCurrentMonth(), rows: [] }, stale: true };
  }
}

/**
 * Append an inquiry to the inquiries sheet
 * No caching - writes directly to the sheet
 */
export async function appendInquiry(inquiry: InquiryData): Promise<void> {
  const createdAt = new Date().toISOString();
  const values = [
    [
      createdAt,
      inquiry.hospitalName,
      inquiry.contactNumber,
      inquiry.message,
      inquiry.ip,
      inquiry.userAgent,
    ],
  ];

  await appendToSheet(RANGES.INQUIRIES, values);
}

/**
 * Append a sales lead to the sales_leads sheet
 * For unregistered BRN users who want installment info
 */
export async function appendSalesLead(lead: SalesLeadData): Promise<void> {
  const createdAt = new Date().toISOString();
  const values = [
    [
      createdAt,
      lead.hospitalName,
      lead.contactNumber,
      lead.brn,
      lead.ip,
      lead.userAgent,
    ],
  ];

  await appendToSheet(RANGES.SALES_LEADS, values);
}
