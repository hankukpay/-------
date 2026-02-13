import { describe, it, expect } from "vitest";
import { contactFormSchema, brnSchema } from "./validations";
import { MAX_INPUT_LENGTH, MAX_MESSAGE_LENGTH } from "./constants";

describe("contactFormSchema", () => {
  describe("hospitalName", () => {
    it("should pass with valid hospital name", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
    });

    it("should fail with empty hospital name", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("병원/의원명을 입력해주세요.");
      }
    });

    it("should trim whitespace from hospital name", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "  한국내과  ",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.hospitalName).toBe("한국내과");
      }
    });

    it("should remove angle brackets from hospital name", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "<script>한국내과</script>",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.hospitalName).toBe("script한국내과/script");
      }
    });

    it("should fail if hospital name exceeds max length", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "a".repeat(MAX_INPUT_LENGTH + 1),
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("contactNumber", () => {
    it("should pass with valid mobile number", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
    });

    it("should pass with mobile number without hyphens", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "01012345678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
    });

    it("should pass with landline number", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "02-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
    });

    it("should fail with invalid phone format", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "12345",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("올바른 연락처 형식");
      }
    });

    it("should fail with empty contact number", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("message", () => {
    it("should pass with valid message", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "문의 내용입니다.",
      });
      expect(result.success).toBe(true);
    });

    it("should fail with empty message", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "",
      });
      expect(result.success).toBe(false);
    });

    it("should fail if message exceeds max length", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "a".repeat(MAX_MESSAGE_LENGTH + 1),
      });
      expect(result.success).toBe(false);
    });

    it("should remove angle brackets from message", () => {
      const result = contactFormSchema.safeParse({
        hospitalName: "한국내과",
        contactNumber: "010-1234-5678",
        message: "<script>alert('xss')</script>",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.message).not.toContain("<");
        expect(result.data.message).not.toContain(">");
      }
    });
  });
});

describe("brnSchema", () => {
  it("should pass with valid 10-digit BRN", () => {
    const result = brnSchema.safeParse("1234567890");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("1234567890");
    }
  });

  it("should normalize BRN with hyphens", () => {
    const result = brnSchema.safeParse("123-45-67890");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("1234567890");
    }
  });

  it("should normalize BRN with spaces", () => {
    const result = brnSchema.safeParse("123 45 67890");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("1234567890");
    }
  });

  it("should fail with empty input", () => {
    const result = brnSchema.safeParse("");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("사업자등록번호를 입력해주세요.");
    }
  });

  it("should fail with less than 10 digits", () => {
    const result = brnSchema.safeParse("123456789");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("사업자등록번호는 10자리 숫자여야 합니다.");
    }
  });

  it("should fail with more than 10 digits", () => {
    const result = brnSchema.safeParse("12345678901");
    expect(result.success).toBe(false);
  });

  it("should fail with non-numeric characters after normalization", () => {
    const result = brnSchema.safeParse("12345ABCDE");
    expect(result.success).toBe(false);
  });
});
