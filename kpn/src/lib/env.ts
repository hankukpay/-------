/**
 * Environment configuration with Zod validation
 */

import { z } from "zod";

// Environment schema
const envSchema = z.object({
  // Mock mode: true = use local JSON files, false = use Google Sheets
  MOCK_MODE: z
    .string()
    .optional()
    .transform((val) => val !== "false"),

  // Site URL for canonical/OG/robots/sitemap
  SITE_URL: z.string().url().optional().default("https://example.com"),

  // Google Sheets (Phase 2)
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().optional().default(""),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().optional().default(""),
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: z
    .string()
    .optional()
    .default("")
    .transform((val) => val.replace(/\\n/g, "\n")),

  // Cache settings
  SHEETS_CACHE_TTL_SECONDS: z
    .string()
    .optional()
    .default("600")
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),

  SHEETS_FETCH_TIMEOUT_MS: z
    .string()
    .optional()
    .default("3000")
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),

  // Debug logging
  SHEETS_DEBUG: z
    .string()
    .optional()
    .default("false")
    .transform((val) => ["1", "true", "yes"].includes(val.toLowerCase())),

  // Slack webhook URL for notifications
  SLACK_WEBHOOK_URL: z.string().url().optional(),

  // Public Data Portal API key (for business info lookup)
  PUBLIC_DATA_API_KEY: z.string().optional().default(""),
});

// Parse and validate environment variables
function validateEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "[ENV] Invalid environment variables:",
      parsed.error.flatten().fieldErrors
    );
    throw new Error("Invalid environment configuration");
  }

  return parsed.data;
}

export const env = validateEnv();
