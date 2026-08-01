import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { cancelOrder } from "@/app/(operational-dashboard)/api/admin/orders/repositories/orders";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/orders/:id/cancel — admin cancels an order
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const { id } = await params;

    const row = await cancelOrder(id, admin.sub);

    if (!row) {
      return errorResponse("Order not found or already cancelled", 409);
    }
    return ok(row);
  });
}
