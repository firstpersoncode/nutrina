import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { and, eq } from "drizzle-orm";
import { db, withTransaction } from "@/db";
import { orderItems, orders, payments, products, promos } from "@/db/schema";

export type OrderRow = typeof orders.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type PromoRow = typeof promos.$inferSelect;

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

export async function createOrderWithInvoice(input: {
  code: string;
  customerId: string;
  startsAt: Date;
  endsAt: Date;
  deliveryTime: string;
  fees: number;
  total: number;
  promoId: string | null;
  items: { productId: string; note?: string }[];
  invoiceCode: string;
  invoiceTotal: number;
  invoiceExpiredAt: Date;
}) {
  return withTransaction(async (tx) => {
    const [o] = await tx
      .insert(orders)
      .values({
        code: input.code,
        customerId: input.customerId,
        createdBy: input.customerId,
        status: "pending",
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        deliveryTime: input.deliveryTime,
        fees: input.fees,
        total: input.total,
        promoId: input.promoId,
      })
      .returning();

    await tx.insert(orderItems).values(
      input.items.map((i) => ({
        orderId: o.id,
        productId: i.productId,
        note: i.note,
      })),
    );

    await tx.insert(payments).values({
      code: input.invoiceCode,
      orderId: o.id,
      createdBy: input.customerId,
      status: "pending",
      total: input.invoiceTotal,
      expiredAt: input.invoiceExpiredAt,
    });

    return { order: o, invoiceCode: input.invoiceCode };
  });
}

// Layer 1 — Redis cache (user-scoped key). Ownership is still enforced in the
// handler after the read, so caching by invoice code never bypasses authz.
// Tagged `orders` so payment/refund mutations can purge the aggregate.
export const getOrderByInvoiceCode = cache(
  cacheKeys.order.byInvoiceCode,
  cacheTtl.order,
  async (invoiceCode: string) => {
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
  },
  (args) => [cacheTags.orders, cacheTags.order(args[0])],
);

export type OrderAggregate = NonNullable<
  Awaited<ReturnType<typeof getOrderByInvoiceCode>>
>;

export async function findOwnedOrder(customerId: string, orderId: string) {
  const [row] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.customerId, customerId)))
    .limit(1);
  return row ?? null;
}
