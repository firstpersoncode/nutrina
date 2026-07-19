import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { rejectCustomerRefundRequest } from "@/app/(operational-dashboard)/api/repositories/refund-requests";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/client/v1/refund-requests/:id/reject
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;
    const rejected = await rejectCustomerRefundRequest(id);
    if (!rejected) return errorResponse("Request not found or already handled", 409);
    return ok({ rejected: true });
  });
}
