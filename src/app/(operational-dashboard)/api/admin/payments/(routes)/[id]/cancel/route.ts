import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { cancelPayment } from "@/app/(operational-dashboard)/api/admin/payments/repositories/payments";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/payments/:id/cancel — soft cancel: only update the status and
// record who cancelled it and when. Never deletes the payment. [id] is the code.
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const row = await cancelPayment(id, admin.sub);

    if (!row) return errorResponse("Payment not found or already closed", 409);
    return ok(row);
  });
}
