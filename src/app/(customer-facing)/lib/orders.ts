import "server-only";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { customerRefundRequests, orders, payments } from "@/db/schema";

const ORDER_WITH = {
  customer: { with: { addresses: true } },
  promo: true,
  items: { with: { product: true } },
  deliveries: { with: { courier: true } },
  payments: true,
  refunds: true,
  fulfillments: { with: { paymentProofs: true } },
  receipts: { with: { refundProofs: true } },
} as const;

/** Full order aggregate looked up by an invoice (payment) code. */
export async function getOrderByInvoiceCode(invoiceCode: string) {
  const [pay] = await db
    .select({ orderId: payments.orderId })
    .from(payments)
    .where(eq(payments.code, invoiceCode))
    .limit(1);
  if (!pay) return null;
  return db.query.orders.findFirst({
    where: eq(orders.id, pay.orderId),
    with: ORDER_WITH,
  });
}

/**
 * True if the order has a refund request that hasn't been rejected (pending or
 * approved). Blocks the customer from opening another refund request — even
 * before the OTP is verified (i.e. before a `refunds` row exists).
 */
export async function hasOpenRefundRequest(orderId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: customerRefundRequests.id })
    .from(customerRefundRequests)
    .where(
      and(
        eq(customerRefundRequests.orderId, orderId),
        ne(customerRefundRequests.status, "rejected"),
      ),
    )
    .limit(1);
  return !!row;
}
