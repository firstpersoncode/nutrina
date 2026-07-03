import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { rejectOtpRequest } from "@/app/(operational-dashboard)/lib/otp";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/otp-requests/:id/reject
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const ok2 = await rejectOtpRequest(id);
    if (!ok2) return errorResponse("Request not found or already handled", 409);
    return ok({ rejected: true });
  });
}
