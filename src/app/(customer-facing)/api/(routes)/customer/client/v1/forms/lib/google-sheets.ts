import "server-only";
import { JWT } from "google-auth-library";
import axios from "axios";
import { getAdminConfig } from "@/app/(customer-facing)/api/repositories/admin-config";

/** Credentials live in `admin_config` (admin-only table). Read fresh each
 * call — no caching — so a just-updated key/email is never stale. */
async function client(): Promise<JWT> {
  const cfg = await getAdminConfig();
  if (!cfg.googleSheetsClientEmail || !cfg.googleSheetsPrivateKey) {
    throw new Error("Google Sheets integration is not configured");
  }
  return new JWT({
    email: cfg.googleSheetsClientEmail,
    key: cfg.googleSheetsPrivateKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function accessToken(): Promise<string> {
  const { token } = await (await client()).getAccessToken();
  if (!token) throw new Error("Failed to obtain Google access token");
  return token;
}

/** Resolves a sheet tab's title from its gid (values.* endpoints need the title, not the gid). */
export async function resolveSheetTitle(spreadsheetId: string, gid: string): Promise<string> {
  const token = await accessToken();
  const { data } = await axios.get(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`,
    { params: { fields: "sheets.properties" }, headers: { Authorization: `Bearer ${token}` } },
  );
  const sheets = (data?.sheets ?? []) as { properties: { sheetId: number; title: string } }[];
  const match = sheets.find((s) => String(s.properties.sheetId) === String(gid));
  if (!match) throw new Error("Could not find that tab in the spreadsheet");
  return match.properties.title;
}

export async function appendRow(
  spreadsheetId: string,
  sheetTitle: string,
  values: unknown[],
): Promise<void> {
  const token = await accessToken();
  const range = encodeURIComponent(`${sheetTitle}!A1`);
  await axios.post(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append`,
    { values: [values] },
    {
      params: { valueInputOption: "RAW", insertDataOption: "INSERT_ROWS" },
      headers: { Authorization: `Bearer ${token}` },
    },
  );
}
