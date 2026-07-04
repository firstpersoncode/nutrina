import { NextRequest } from "next/server";
import { z } from "zod";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { customerRefundRequests, customers, orders, payments, refunds } from "@/db/schema";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { verifyOtp } from "@/app/(customer-facing)/lib/otp";
import { refundCode } from "@/app/(customer-facing)/lib/code";

const schema = z.object({
  orderId: z.string().uuid(),
  code: z.string().min(4),
});

// POST /api/refunds/verify — validate OTP then create the refund request
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const { orderId, code } = schema.parse(await req.json());

    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.customerId, customerId)))
      .limit(1);
    if (!order) return errorResponse("Order not found", 404);

    const [customer] = await db
      .select({ phone: customers.phone })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);
    if (!customer) return errorResponse("Customer not found", 404);

    const valid = await verifyOtp({
      phone: customer.phone,
      purpose: "refund_request",
      code,
      refId: orderId,
    });
    if (!valid) return errorResponse("Invalid or expired OTP", 400);

    // Refund amount = the finished payment total.
    const [payment] = await db
      .select()
      .from(payments)
      .where(and(eq(payments.orderId, orderId), isNotNull(payments.finishedAt)))
      .orderBy(desc(payments.createdAt))
      .limit(1);

    // Carry the reason the customer gave at request time.
    const [reqRow] = await db
      .select({
        reason: customerRefundRequests.reason,
        bankName: customerRefundRequests.bankName,
        bankAccount: customerRefundRequests.bankAccount,
        bankAccountName: customerRefundRequests.bankAccountName,
      })
      .from(customerRefundRequests)
      .where(eq(customerRefundRequests.orderId, orderId))
      .orderBy(desc(customerRefundRequests.createdAt))
      .limit(1);

    const [refund] = await db
      .insert(refunds)
      .values({
        code: refundCode(),
        orderId,
        createdBy: customerId,
        status: "requested",
        total: payment?.total ?? order.total,
        reason: reqRow?.reason ?? null,
        bankName: reqRow?.bankName ?? null,
        bankAccount: reqRow?.bankAccount ?? null,
        bankAccountName: reqRow?.bankAccountName ?? null,
        expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      })
      .returning();

    return created({ refundId: refund.id });
  });
}
