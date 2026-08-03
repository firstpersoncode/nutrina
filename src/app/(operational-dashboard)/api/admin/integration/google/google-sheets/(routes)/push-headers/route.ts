import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  parseSheetUrl,
  resolveSheetTitle,
  readHeaderRow,
  mergeHeaderRow,
  writeHeaderRow,
} from "../../lib/google-sheets";

const schema = z.object({
  sheetUrl: z.string().min(1),
  headers: z.array(z.string()).min(1),
});

// POST /api/admin/integration/google/google-sheets/push-headers — additive only:
// keeps every existing header column (and its data) untouched, appending any
// new field labels as trailing columns. Removing a field from the builder
// never removes/reorders its old column — it just stops receiving new
// headers/values, so historical data in the sheet is never lost.
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const { sheetUrl, headers } = schema.parse(await req.json());

    let spreadsheetId: string, gid: string;
    try {
      ({ spreadsheetId, gid } = parseSheetUrl(sheetUrl));
    } catch (err) {
      return errorResponse(err instanceof Error ? err.message : "Invalid sheet link", 422);
    }

    try {
      const sheetTitle = await resolveSheetTitle(spreadsheetId, gid);
      const existing = await readHeaderRow(spreadsheetId, sheetTitle);
      const merged = mergeHeaderRow(existing, headers);
      if (merged.length !== existing.length) {
        await writeHeaderRow(spreadsheetId, sheetTitle, merged);
      }
      return ok({ ok: true, headers: merged, added: merged.length - existing.length });
    } catch (err) {
      return errorResponse(err instanceof Error ? err.message : "Could not write to that sheet", 422);
    }
  });
}
