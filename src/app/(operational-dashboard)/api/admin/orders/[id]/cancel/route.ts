import { NextRequest } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/orders/:id/cancel — admin cancels an order
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(2);
    const { id } = await params;

    const [row] = await db
      .update(orders)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        cancelledBy: admin.sub,
      })
      .where(and(eq(orders.code, id), ne(orders.status, "cancelled")))
      .returning();

    if (!row) {
      return errorResponse("Order not found or already cancelled", 409);
    }
    return ok(row);
  });
}
