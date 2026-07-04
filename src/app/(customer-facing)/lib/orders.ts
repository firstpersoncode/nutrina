import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, payments } from "@/db/schema";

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
