import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listFulfillments } from "@/app/(operational-dashboard)/api/admin/fulfillments/repositories/fulfillments";

// GET /api/admin/fulfillments — level 2
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(2);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listFulfillments({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}
