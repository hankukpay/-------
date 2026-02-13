import { describe, it, expect } from "vitest";
import {
  normalizeBrn,
  isValidBrnFormat,
  isValidBrnChecksum,
  validateBrn,
} from "./brn";

describe("normalizeBrn", () => {
  it("removes hyphens from BRN", () => {
    expect(normalizeBrn("123-45-67890")).toBe("1234567890");
  });

  it("removes spaces from BRN", () => {
    expect(normalizeBrn("123 45 67890")).toBe("1234567890");
  });

  it("removes mixed separators", () => {
    expect(normalizeBrn("123-45 67890")).toBe("1234567890");
  });

  it("returns same string if already normalized", () => {
    expect(normalizeBrn("1234567890")).toBe("1234567890");
  });

  it("handles empty string", () => {
    expect(normalizeBrn("")).toBe("");
  });
});

describe("isValidBrnFormat", () => {
  it("returns true for valid 10-digit BRN", () => {
    expect(isValidBrnFormat("1234567890")).toBe(true);
  });

  it("returns true for BRN with hyphens", () => {
    expect(isValidBrnFormat("123-45-67890")).toBe(true);
  });

  it("returns false for less than 10 digits", () => {
    expect(isValidBrnFormat("123456789")).toBe(false);
  });

  it("returns false for more than 10 digits", () => {
    expect(isValidBrnFormat("12345678901")).toBe(false);
  });

  it("returns false for non-numeric characters", () => {
    expect(isValidBrnFormat("123456789a")).toBe(false);
  });

  it("returns false for empty string", () => {
    expect(isValidBrnFormat("")).toBe(false);
  });
});

describe("isValidBrnChecksum", () => {
  // 1234567891 passes the checksum algorithm
  it("returns true for valid checksum (1234567891)", () => {
    expect(isValidBrnChecksum("1234567891")).toBe(true);
  });

  // 1234567890 fails the checksum algorithm
  it("returns false for invalid checksum (1234567890)", () => {
    expect(isValidBrnChecksum("1234567890")).toBe(false);
  });

  it("returns false for wrong length", () => {
    expect(isValidBrnChecksum("123456789")).toBe(false);
  });

  it("handles BRN with hyphens", () => {
    expect(isValidBrnChecksum("123-45-67891")).toBe(true);
  });

  // Known valid BRNs for testing
  it("validates known valid BRN patterns", () => {
    // These are algorithmically valid (checksum passes)
    expect(isValidBrnChecksum("1078616054")).toBe(true);
    expect(isValidBrnChecksum("2208162517")).toBe(true);
  });
});

describe("validateBrn", () => {
  it("returns valid for correct BRN", () => {
    const result = validateBrn("1234567891");
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe("1234567891");
    expect(result.error).toBeUndefined();
  });

  it("returns invalid with format error for short BRN", () => {
    const result = validateBrn("123456789");
    expect(result.valid).toBe(false);
    expect(result.error).toBe("사업자등록번호는 10자리 숫자여야 합니다.");
  });

  it("returns invalid with checksum error for wrong checksum", () => {
    const result = validateBrn("1234567890");
    expect(result.valid).toBe(false);
    expect(result.error).toBe("유효하지 않은 사업자등록번호입니다.");
  });

  it("normalizes BRN with hyphens", () => {
    const result = validateBrn("123-45-67891");
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe("1234567891");
  });

  it("returns normalized value even when invalid", () => {
    const result = validateBrn("123-45-67890");
    expect(result.valid).toBe(false);
    expect(result.normalized).toBe("1234567890");
  });
});
