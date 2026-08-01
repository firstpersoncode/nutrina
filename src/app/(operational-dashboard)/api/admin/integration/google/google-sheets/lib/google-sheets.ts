import "server-only";
import { JWT } from "google-auth-library";
import axios from "axios";
import { getAdminConfig } from "@/app/(operational-dashboard)/api/admin/admin-config/repositories/admin-config";

const SPREADSHEET_ID_RE = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/;
const GID_RE = /[?#&]gid=(\d+)/;

/** Credentials live in `admin_config` (admin-only table), not env vars, so
 * they're editable from the Admin config screen. Read fresh each call — no
 * caching — so a just-updated key/email is never stale. */
async function client(): Promise<JWT> {
  const cfg = await getAdminConfig();
  if (!cfg.googleSheetsClientEmail || !cfg.googleSheetsPrivateKey) {
    throw new Error(
      "Google Sheets integration is not configured — set credentials in Admin config",
    );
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

export function parseSheetUrl(url: string): { spreadsheetId: string; gid: string } {
  const idMatch = url.match(SPREADSHEET_ID_RE);
  if (!idMatch) throw new Error("Could not find a spreadsheet id in that link");
  const gidMatch = url.match(GID_RE);
  return { spreadsheetId: idMatch[1], gid: gidMatch?.[1] ?? "0" };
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

/** Reads the current row-1 header cells (empty if the row has no values yet). */
export async function readHeaderRow(spreadsheetId: string, sheetTitle: string): Promise<string[]> {
  const token = await accessToken();
  const range = encodeURIComponent(`${sheetTitle}!1:1`);
  const { data } = await axios.get(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return ((data?.values?.[0] ?? []) as unknown[]).map((v) => String(v ?? ""));
}

/** Additive merge: keeps every existing header (and its column position —
 * and whatever data lives beneath it) untouched, and appends any of the
 * desired headers not already present as new trailing columns. Never
 * reorders or drops an existing column, so removing a field from the form
 * builder never destroys that column's historical data. */
export function mergeHeaderRow(existing: string[], desired: string[]): string[] {
  const merged = [...existing];
  for (const h of desired) {
    if (!merged.includes(h)) merged.push(h);
  }
  return merged;
}

export async function writeHeaderRow(
  spreadsheetId: string,
  sheetTitle: string,
  headers: string[],
): Promise<void> {
  const token = await accessToken();
  const range = encodeURIComponent(`${sheetTitle}!1:1`);
  await axios.put(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`,
    { values: [headers] },
    { params: { valueInputOption: "RAW" }, headers: { Authorization: `Bearer ${token}` } },
  );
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
