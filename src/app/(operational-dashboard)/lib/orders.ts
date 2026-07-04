import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

/** Full order aggregate for the admin order detail (looked up by order code). */
export async function getOrderDetail(code: string) {
  return db.query.orders.findFirst({
    where: eq(orders.code, code),
    with: {
      customer: { with: { addresses: true } },
      promo: true,
      items: { with: { product: true } },
      deliveries: { with: { courier: true } },
      payments: true,
      refunds: true,
      fulfillments: { with: { paymentProofs: true } },
      receipts: { with: { refundProofs: true } },
    },
  });
}

export type OrderDetail = Awaited<ReturnType<typeof getOrderDetail>>;
