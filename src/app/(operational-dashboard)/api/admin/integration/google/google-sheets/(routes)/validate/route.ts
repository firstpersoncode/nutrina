import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getAdminConfig } from "@/app/(operational-dashboard)/api/admin/admin-config/repositories/admin-config";
import { parseSheetUrl, resolveSheetTitle } from "../../lib/google-sheets";

const schema = z.object({ sheetUrl: z.string().min(1) });

// POST /api/admin/integration/google/google-sheets/validate — resolve a pasted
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
    } catch (err) {
      if (err instanceof Error && err.message.includes("not configured")) {
        return errorResponse(err.message, 422);
      }
      const cfg = await getAdminConfig();
      return errorResponse(
        cfg.googleSheetsClientEmail
          ? `Could not access that sheet — share it (Editor) with ${cfg.googleSheetsClientEmail} and try again`
          : "Could not access that sheet",
        422,
      );
    }
  });
}
