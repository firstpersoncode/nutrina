import { NextRequest } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, payments } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";

const schema = z.object({ orderId: z.string().uuid(), method: z.string().min(1) });

// POST /api/payments/method — customer selects the bank they'll transfer to
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId, method } = schema.parse(await req.json());

    const [order] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.customerId, customerId)))
      .limit(1);
    if (!order) return errorResponse("Order not found", 404);

    const [payment] = await db
      .select({ id: payments.id })
      .from(payments)
      .where(and(eq(payments.orderId, orderId), eq(payments.status, "pending")))
      .orderBy(desc(payments.createdAt))
      .limit(1);
    if (!payment) return errorResponse("No pending payment", 409);

    await db.update(payments).set({ method }).where(eq(payments.id, payment.id));
    return ok({ method });
  });
}
