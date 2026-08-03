import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { finishRefund } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/:id/finish — finish refund (only if refunded).
// Mirrors the payment finish flow (paid→finished ⇒ refunded→finished).
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const row = await finishRefund(id, admin.sub);

    if (!row) {
      return errorResponse("Refund not found or not in refunded state", 409);
    }
    return ok(row);
  });
}
