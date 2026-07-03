import { NextRequest } from "next/server";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, payments } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { createSnapTransaction } from "@/app/(customer-facing)/lib/payment";

const schema = z.object({ orderId: z.string().uuid() });

// POST /api/payments — create a Midtrans Snap transaction for an order's invoice
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId } = schema.parse(await req.json());

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.customerId, customerId)))
      .limit(1);
    if (!order) return errorResponse("Order not found", 404);

    const [payment] = await db
      .select()
      .from(payments)
      .where(and(eq(payments.orderId, orderId), eq(payments.status, "pending")))
      .orderBy(desc(payments.createdAt))
      .limit(1);
    if (!payment) return errorResponse("No pending payment for this order", 409);

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);

    // Unique gateway order id (Midtrans requires uniqueness per attempt).
    const gatewayOrderId = `${orderId}-${payment.id.slice(0, 8)}`;
    const snap = await createSnapTransaction({
      orderId: gatewayOrderId,
      grossAmount: payment.total,
      customer: {
        name: customer?.name ?? "Customer",
        email: customer?.email ?? "customer@example.com",
        phone: customer?.phone ?? "",
      },
    });

    await db
      .update(payments)
      .set({ method: "midtrans", gatewayRef: gatewayOrderId })
      .where(eq(payments.id, payment.id));

    return ok({ redirectUrl: snap.redirectUrl, token: snap.token });
  });
}
