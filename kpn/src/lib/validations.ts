import { z } from "zod";
import { MAX_INPUT_LENGTH, MAX_MESSAGE_LENGTH } from "./constants";

// Korean phone number regex
const PHONE_REGEX = /^(0\d{1,2}-?\d{3,4}-?\d{4}|01[0-9]-?\d{3,4}-?\d{4})$/;

// Contact form schema
export const contactFormSchema = z.object({
  hospitalName: z
    .string()
    .min(1, "병원/의원명을 입력해주세요.")
    .max(MAX_INPUT_LENGTH, `병원명은 ${MAX_INPUT_LENGTH}자 이내로 입력해주세요.`)
    .transform((val) => val.trim().replace(/[<>]/g, "")),
  contactNumber: z
    .string()
    .min(1, "연락처를 입력해주세요.")
    .max(20, "연락처는 20자 이내로 입력해주세요.")
    .transform((val) => val.trim().replace(/\s/g, ""))
    .refine((val) => PHONE_REGEX.test(val), {
      message: "올바른 연락처 형식을 입력해주세요. (예: 010-1234-5678)",
    }),
  message: z
    .string()
    .min(1, "문의 내용을 입력해주세요.")
    .max(MAX_MESSAGE_LENGTH, `문의 내용은 ${MAX_MESSAGE_LENGTH}자 이내로 입력해주세요.`)
    .transform((val) => val.trim().replace(/[<>]/g, "")),
});

// Sales lead form schema (simplified - no message required)
export const salesLeadSchema = z.object({
  hospitalName: z
    .string()
    .min(1, "병원/의원명을 입력해주세요.")
    .max(MAX_INPUT_LENGTH, `병원명은 ${MAX_INPUT_LENGTH}자 이내로 입력해주세요.`)
    .transform((val) => val.trim().replace(/[<>]/g, "")),
  contactNumber: z
    .string()
    .min(1, "연락처를 입력해주세요.")
    .max(20, "연락처는 20자 이내로 입력해주세요.")
    .transform((val) => val.trim().replace(/\s/g, ""))
    .refine((val) => PHONE_REGEX.test(val), {
      message: "올바른 연락처 형식을 입력해주세요. (예: 010-1234-5678)",
    }),
  brn: z
    .string()
    .optional()
    .transform((val) => val?.replace(/[^0-9]/g, "") ?? ""),
});

// BRN (Business Registration Number) schema
export const brnSchema = z
  .string()
  .min(1, "사업자등록번호를 입력해주세요.")
  .transform((val) => val.replace(/[^0-9]/g, ""))
  .refine((val) => val.length === 10, {
    message: "사업자등록번호는 10자리 숫자여야 합니다.",
  });

// JSON data schemas for runtime validation
export const brnAllowlistSchema = z.object({
  version: z.number(),
  updatedAt: z.string(),
  brns: z.array(z.string()),
});

const installmentRowSchema = z.object({
  cardCompany: z.string(),
  terms: z.string(),
});

export const installmentDataSchema = z.object({
  version: z.number(),
  month: z.string(),
  rows: z.array(installmentRowSchema),
});
