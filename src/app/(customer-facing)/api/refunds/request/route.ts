import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, payments, refunds } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { createOtpRequest } from "@/app/(customer-facing)/lib/otp";

const schema = z.object({ orderId: z.string().uuid() });

// POST /api/refunds/request — validate eligibility, send OTP to customer WhatsApp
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

    // Payment must be finished (successful in the system).
    const [paidFinished] = await db
      .select({ id: payments.id })
      .from(payments)
      .where(and(eq(payments.orderId, orderId), isNotNull(payments.finishedAt)))
      .limit(1);
    if (!paidFinished) {
      return errorResponse("Refund available only after payment is finished", 409);
    }

    // No active or finished refund (only cancelled/none allowed).
    const blocking = await db
      .select({ id: refunds.id })
      .from(refunds)
      .where(
        and(
          eq(refunds.orderId, orderId),
          inArray(refunds.status, ["requested", "refunded", "finished"]),
        ),
      );
    if (blocking.length > 0) {
      return errorResponse("An active or completed refund already exists", 409);
    }

    const [customer] = await db
      .select({ phone: customers.phone, name: customers.name })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) return errorResponse("Customer not found", 404);

    await createOtpRequest({
      phone: customer.phone,
      purpose: "refund_request",
      refId: orderId,
      label: `Refund · ${customer.name} · order ${orderId.slice(0, 8)}`,
    });

    return ok({ requested: true });
  });
}
