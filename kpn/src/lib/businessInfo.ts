/**
 * Public Data Portal Business Info API
 * https://www.data.go.kr/tcs/dss/selectApiDataDetailView.do?publicDataPk=15081808
 */

import { env } from "./env";

export interface BusinessInfo {
  brn: string;
  businessName?: string;
  businessType?: string;
  taxType?: string; // 과세유형 (01: 부가가치세 일반과세자, 02: 부가가치세 간이과세자, 03: 부가가치세 면세사업자 등)
  status?: string; // 사업자상태 (01: 계속사업자, 02: 휴업자, 03: 폐업자)
  statusDesc?: string; // 상태 설명
}

interface NtsApiResponse {
  status_code: string;
  match_cnt: number;
  request_cnt: number;
  data: Array<{
    b_no: string; // 사업자등록번호
    b_stt: string; // 납세자상태 (계속, 휴업, 폐업)
    b_stt_cd: string; // 납세자상태코드 (01: 계속, 02: 휴업, 03: 폐업)
    tax_type: string; // 과세유형메세지
    tax_type_cd: string; // 과세유형코드
    end_dt: string; // 폐업일 (YYYYMMDD)
    utcc_yn: string; // 단위과세전환폐업여부 (Y/N)
    tax_type_change_dt: string; // 최근과세유형전환일자
    invoice_apply_dt: string; // 세금계산서적용일자
    rbf_tax_type: string; // 직전과세유형메세지
    rbf_tax_type_cd: string; // 직전과세유형코드
  }>;
}

const STATUS_MAP: Record<string, string> = {
  "01": "계속사업자",
  "02": "휴업자",
  "03": "폐업자",
};

const TAX_TYPE_MAP: Record<string, string> = {
  "01": "부가가치세 일반과세자",
  "02": "부가가치세 간이과세자",
  "03": "부가가치세 면세사업자",
  "04": "비영리법인 또는 국가기관",
  "05": "고유번호가 부여된 단체",
  "06": "부가가치세 간이과세자(세금계산서 발급사업자)",
};

/**
 * Fetch business info from Public Data Portal (국세청 사업자등록정보 상태조회)
 * Note: This API only provides status info, not business name or type.
 * For business name, we'd need a paid API like bizno.net or NICE.
 */
export async function fetchBusinessStatus(brn: string): Promise<BusinessInfo | null> {
  if (!env.PUBLIC_DATA_API_KEY) {
    console.warn("[fetchBusinessStatus] PUBLIC_DATA_API_KEY not set");
    return null;
  }

  try {
    const normalizedBrn = brn.replace(/-/g, "");

    const response = await fetch(
      `https://api.odcloud.kr/api/nts-businessman/v1/status?serviceKey=${encodeURIComponent(env.PUBLIC_DATA_API_KEY)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          b_no: [normalizedBrn],
        }),
        // 3 second timeout
        signal: AbortSignal.timeout(3000),
      }
    );

    if (!response.ok) {
      console.error("[fetchBusinessStatus] API error:", response.status, response.statusText);
      return null;
    }

    const result: NtsApiResponse = await response.json();

    if (result.data && result.data.length > 0) {
      const data = result.data[0];
      return {
        brn: normalizedBrn,
        status: data.b_stt_cd,
        statusDesc: STATUS_MAP[data.b_stt_cd] || data.b_stt,
        taxType: TAX_TYPE_MAP[data.tax_type_cd] || data.tax_type,
      };
    }

    return null;
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      console.warn("[fetchBusinessStatus] Request timeout");
    } else {
      console.error("[fetchBusinessStatus] Error:", error);
    }
    return null;
  }
}
