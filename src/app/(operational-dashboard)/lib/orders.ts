import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

/** Full order aggregate for the admin order detail. */
export async function getOrderDetail(id: string) {
  return db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      customer: true,
      promo: true,
      items: { with: { product: true } },
      deliveries: { with: { courier: true } },
      payments: true,
      refunds: true,
      fulfillments: true,
    },
  });
}

export type OrderDetail = Awaited<ReturnType<typeof getOrderDetail>>;
