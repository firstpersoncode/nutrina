import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listRefundRequests } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refund-requests";

// GET /api/admin/refunds/requests — level 3
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(3);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listRefundRequests({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}
