import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listCourierSigninRequests } from "@/app/(operational-dashboard)/api/repositories/courier-signin-requests";

// GET /api/admin/client/v1/courier-signin-requests — level 1
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listCourierSigninRequests({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}
