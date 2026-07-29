import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { env } from "@/app/(operational-dashboard)/lib/env";
import { parseSheetUrl, resolveSheetTitle } from "../lib/google-sheets";

const schema = z.object({ sheetUrl: z.string().min(1) });

// POST /api/admin/client/v1/integrations/sheets/validate — resolve a pasted
// sheet tab link to a spreadsheetId + tab title, confirming the service
// account has access.
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const { sheetUrl } = schema.parse(await req.json());

    let spreadsheetId: string, gid: string;
    try {
      ({ spreadsheetId, gid } = parseSheetUrl(sheetUrl));
    } catch (err) {
      return errorResponse(err instanceof Error ? err.message : "Invalid sheet link", 422);
    }

    try {
      const sheetTitle = await resolveSheetTitle(spreadsheetId, gid);
      return ok({ spreadsheetId, gid, sheetTitle });
    } catch {
      return errorResponse(
        `Could not access that sheet — share it (Editor) with ${env.googleSheets().clientEmail} and try again`,
        422,
      );
    }
  });
}
