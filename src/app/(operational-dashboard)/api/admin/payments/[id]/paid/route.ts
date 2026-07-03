import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { fulfillments, payments } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { fulfillmentCode } from "@/app/(operational-dashboard)/lib/code";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/payments/:id/paid — admin verified bank transfer proof.
// Marks the payment paid and opens a fulfillment for the order (idempotent).
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(3);
    const { id } = await params;

    const row = await db.transaction(async (tx) => {
      const [paid] = await tx
        .update(payments)
        .set({ status: "paid", paidAt: new Date() })
        .where(and(eq(payments.code, id), eq(payments.status, "pending")))
        .returning();
      if (!paid) return null;

      // One fulfillment per order.
      const existing = await tx
        .select({ id: fulfillments.id })
        .from(fulfillments)
        .where(eq(fulfillments.orderId, paid.orderId))
        .limit(1);
      if (existing.length === 0) {
        await tx.insert(fulfillments).values({ code: fulfillmentCode(), orderId: paid.orderId, status: "active" });
      }
      return paid;
    });

    if (!row) return errorResponse("Payment not found or not pending", 409);
    return ok(row);
  });
}
