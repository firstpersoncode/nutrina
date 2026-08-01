import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { cancelRefund } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/refunds/:id/cancel
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(3);
    const { id } = await params;

    const row = await cancelRefund(id, admin.sub);

    if (!row) return errorResponse("Refund not found or already closed", 409);
    return ok(row);
  });
}
