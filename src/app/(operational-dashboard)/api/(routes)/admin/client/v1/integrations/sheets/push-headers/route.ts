import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { parseSheetUrl, resolveSheetTitle, writeHeaderRow } from "../lib/google-sheets";

const schema = z.object({
  sheetUrl: z.string().min(1),
  headers: z.array(z.string()).min(1),
});

// POST /api/admin/client/v1/integrations/sheets/push-headers — write the
// current field labels as row 1 of the connected sheet tab.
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
      await writeHeaderRow(spreadsheetId, sheetTitle, headers);
      return ok({ ok: true });
    } catch (err) {
      return errorResponse(err instanceof Error ? err.message : "Could not write to that sheet", 422);
    }
  });
}
