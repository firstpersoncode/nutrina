import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listOtpRequests } from "./services/server";

// GET /api/admin/otp-requests — level 1
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listOtpRequests({
      page: params.page,
      pageSize: params.pageSize,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}
