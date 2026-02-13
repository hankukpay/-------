/**
 * Google Sheets API client with Service Account JWT authentication
 */

import { google, sheets_v4 } from "googleapis";
import { env } from "./env";

let sheetsClient: sheets_v4.Sheets | null = null;

/**
 * Get or create a singleton Sheets client
 * Uses Service Account JWT authentication
 */
export function getSheetsClient(): sheets_v4.Sheets {
  if (sheetsClient) {
    return sheetsClient;
  }

  const auth = new google.auth.JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  sheetsClient = google.sheets({ version: "v4", auth });
  return sheetsClient;
}

/**
 * Fetch data from a specific range in the spreadsheet
 * @param range - Sheet range in A1 notation (e.g., "allowlist!A2:C")
 * @param timeoutMs - Request timeout in milliseconds (default from env)
 * @returns 2D array of cell values
 */
export async function fetchSheetRange(
  range: string,
  timeoutMs: number = env.SHEETS_FETCH_TIMEOUT_MS
): Promise<string[][]> {
  const sheets = getSheetsClient();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await sheets.spreadsheets.values.get(
      {
        spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
        range,
      },
      {
        signal: controller.signal,
      }
    );

    return (response.data.values as string[][]) || [];
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Append rows to a sheet (used for inquiries)
 * @param range - Sheet range in A1 notation (e.g., "inquiries!A:F")
 * @param values - 2D array of values to append
 */
export async function appendToSheet(
  range: string,
  values: string[][]
): Promise<void> {
  const sheets = getSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values,
    },
  });
}
