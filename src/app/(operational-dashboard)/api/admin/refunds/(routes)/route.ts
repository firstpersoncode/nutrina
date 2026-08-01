import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listRefunds } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";

// GET /api/admin/refunds — level 3
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(3);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listRefunds({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}
