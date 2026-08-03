import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { rejectCourierSigninRequest } from "@/app/(operational-dashboard)/api/admin/couriers/repositories/courier-signin-requests";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/couriers/signin-requests/:id/reject
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const rejected = await rejectCourierSigninRequest(id);
    if (!rejected) return errorResponse("Request not found or already handled", 409);
    return ok({ rejected: true });
  });
}
