/**
 * Business Registration Number (BRN) utilities
 * 사업자등록번호 유틸리티
 */

/**
 * Normalize BRN: remove hyphens and spaces, keep only digits
 * "123-45-67890" → "1234567890"
 */
export function normalizeBrn(brn: string): string {
  return brn.replace(/[^0-9]/g, "");
}

/**
 * Validate BRN format: must be exactly 10 digits
 */
export function isValidBrnFormat(brn: string): boolean {
  const normalized = normalizeBrn(brn);
  return /^\d{10}$/.test(normalized);
}

/**
 * Validate BRN checksum using Korean BRN validation algorithm
 * 사업자등록번호 체크섬 검증
 */
export function isValidBrnChecksum(brn: string): boolean {
  const normalized = normalizeBrn(brn);
  if (normalized.length !== 10) return false;

  const digits = normalized.split("").map(Number);
  const weights = [1, 3, 7, 1, 3, 7, 1, 3, 5];

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += digits[i] * weights[i];
  }

  // Special handling for the 9th digit (index 8) with weight 5
  sum += Math.floor((digits[8] * 5) / 10);

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === digits[9];
}

/**
 * Full BRN validation: format + checksum
 */
export function validateBrn(brn: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeBrn(brn);

  if (!isValidBrnFormat(brn)) {
    return {
      valid: false,
      normalized,
      error: "사업자등록번호는 10자리 숫자여야 합니다.",
    };
  }

  if (!isValidBrnChecksum(brn)) {
    return {
      valid: false,
      normalized,
      error: "유효하지 않은 사업자등록번호입니다.",
    };
  }

  return { valid: true, normalized };
}
