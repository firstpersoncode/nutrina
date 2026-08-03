import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { getOrderDetail } from "@/app/(operational-dashboard)/api/admin/orders/repositories/orders";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/admin/orders/:id — full aggregate
export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(2);
    const { id } = await params;
    const order = await getOrderDetail(id);
    if (!order) return errorResponse("Order not found", 404);
    return ok(order);
  });
}
