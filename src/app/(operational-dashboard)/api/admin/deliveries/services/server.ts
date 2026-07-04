import "server-only";
import { and, count, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { couriers, customers, deliveries, orders } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildDeliveryListQuery,
  type DeliveryListInput,
} from "../lib/delivery-query";

export interface DeliveryListRow {
  id: string;
  code: string | null;
  orderId: string;
  orderCode: string | null;
  status: string;
  deliveryAddress: string;
  scheduledAt: Date | null;
  preparedAt: Date | null;
  pickedAt: Date | null;
  deliveredAt: Date | null;
  customerName: string;
  courierName: string | null;
}

export async function listDeliveries(
  input: DeliveryListInput & { q?: string },
): Promise<Paginated<DeliveryListRow>> {
  const plan = buildDeliveryListQuery(input);

  // Search across delivery code + order code + customer name + address.
  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(deliveries.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
        ilike(deliveries.deliveryAddress, `%${term}%`),
      )
    : undefined;
  const where = and(...([plan.where, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: deliveries.id,
      code: deliveries.code,
      orderId: deliveries.orderId,
      orderCode: orders.code,
      status: deliveries.status,
      deliveryAddress: deliveries.deliveryAddress,
      scheduledAt: deliveries.scheduledAt,
      preparedAt: deliveries.preparedAt,
      pickedAt: deliveries.pickedAt,
      deliveredAt: deliveries.deliveredAt,
      customerName: customers.name,
      courierName: couriers.name,
    })
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(couriers, eq(deliveries.pickedBy, couriers.id))
    .where(where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getDelivery(id: string) {
  return db.query.deliveries.findFirst({
    where: eq(deliveries.code, id),
    with: { order: { with: { customer: true } }, courier: true },
  });
}
