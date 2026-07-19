import "server-only";
import {
  and,
  count,
  desc,
  eq,
  ilike,
  isNotNull,
  notInArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import {
  addresses,
  courierCoordinates,
  couriers,
  customers,
  deliveries,
  fulfillments,
  orders,
  payments,
} from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  buildDeliveryListQuery,
  type DeliveryListInput,
} from "./delivery-query";

/** One-line address string from an address record (fields nullable). */
export function formatAddress(
  a?: { address?: string | null; city?: string | null; province?: string | null } | null,
): string {
  if (!a) return "—";
  return [a.address, a.city, a.province].filter(Boolean).join(", ") || "—";
}

// One-line delivery address built from the snapshot columns (stored at
// creation time), NOT from the live customer address.
const addressExpr = sql<string>`coalesce(concat_ws(', ', ${deliveries.deliveryAddress}, ${deliveries.deliveryCity}, ${deliveries.deliveryProvince}), '—')`;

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

  // Search across delivery code + order code + customer name + snapshot
  // address fields.
  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(deliveries.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
        ilike(deliveries.deliveryAddress, `%${term}%`),
        ilike(deliveries.deliveryCity, `%${term}%`),
        ilike(deliveries.deliveryProvince, `%${term}%`),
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
      deliveryAddress: addressExpr,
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
  const row = await db.query.deliveries.findFirst({
    where: eq(deliveries.code, id),
    with: {
      order: { with: { customer: true } },
      courier: true,
    },
  });
  if (!row) return null;

  // If picked, include the courier's latest recorded location.
  let courierLocation: {
    lat: number;
    lng: number;
    province: string | null;
    city: string | null;
  } | null = null;
  if (row.pickedBy) {
    const [loc] = await db
      .select({
        lat: courierCoordinates.lat,
        lng: courierCoordinates.lng,
        province: courierCoordinates.province,
        city: courierCoordinates.city,
      })
      .from(courierCoordinates)
      .where(eq(courierCoordinates.courierId, row.pickedBy))
      .orderBy(desc(courierCoordinates.createdAt))
      .limit(1);
    courierLocation = loc ?? null;
  }

  return {
    courierLocation,
    id: row.id,
    orderId: row.orderId,
    status: row.status,
    // Address snapshot (captured at delivery creation time).
    deliveryAddress: formatAddress({
      address: row.deliveryAddress,
      city: row.deliveryCity,
      province: row.deliveryProvince,
    }),
    lat: row.deliveryLat ?? null,
    lng: row.deliveryLng ?? null,
    scheduledAt: row.scheduledAt,
    preparedAt: row.preparedAt,
    pickedAt: row.pickedAt,
    deliveredAt: row.deliveredAt,
    cancelledAt: row.cancelledAt,
    finishedAt: row.finishedAt,
    courier: row.courier
      ? { name: row.courier.name, phone: row.courier.phone }
      : null,
    order: row.order
      ? {
          id: row.order.id,
          customer: row.order.customer
            ? { name: row.order.customer.name, phone: row.order.customer.phone }
            : null,
        }
      : null,
  };
}

export async function getOrderByCode(code: string) {
  return db.query.orders.findFirst({
    where: eq(orders.code, code),
  });
}

export async function getActiveFulfillmentByOrder(orderId: string) {
  return db.query.fulfillments.findFirst({
    where: and(eq(fulfillments.orderId, orderId), eq(fulfillments.status, "active")),
  });
}

export async function getFinishedPaymentByOrder(orderId: string) {
  return db.query.payments.findFirst({
    where: and(eq(payments.orderId, orderId), eq(payments.status, "finished")),
  });
}

export async function getPrimaryAddressByOwner(ownerId: string) {
  return db.query.addresses.findFirst({
    where: and(eq(addresses.ownerId, ownerId), eq(addresses.isPrimary, true)),
  });
}

export async function listDeliveriesByOrder(orderId: string) {
  return db
    .select({ status: deliveries.status, scheduledAt: deliveries.scheduledAt })
    .from(deliveries)
    .where(eq(deliveries.orderId, orderId));
}

export async function createDelivery(input: {
  code: string;
  orderId: string;
  scheduledAt: Date;
  createdBy: string;
  // Address snapshot captured at creation time (see schema comment).
  deliveryAddress?: string | null;
  deliveryCity?: string | null;
  deliveryProvince?: string | null;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  deliveryContact?: string | null;
}) {
  const [row] = await db
    .insert(deliveries)
    .values({
      code: input.code,
      orderId: input.orderId,
      scheduledAt: input.scheduledAt,
      status: "pending",
      createdBy: input.createdBy,
      deliveryAddress: input.deliveryAddress ?? null,
      deliveryCity: input.deliveryCity ?? null,
      deliveryProvince: input.deliveryProvince ?? null,
      deliveryLat: input.deliveryLat ?? null,
      deliveryLng: input.deliveryLng ?? null,
      deliveryContact: input.deliveryContact ?? null,
    })
    .returning();
  return row;
}

export async function cancelDelivery(id: string, cancelledBy: string) {
  const [row] = await db
    .update(deliveries)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy })
    .where(
      and(
        eq(deliveries.code, id),
        notInArray(deliveries.status, ["cancelled", "finished"]),
      ),
    )
    .returning();
  return row;
}

export async function finishDelivery(id: string, finishedBy: string) {
  const [row] = await db
    .update(deliveries)
    .set({ status: "finished", finishedAt: new Date(), finishedBy })
    .where(
      and(
        eq(deliveries.code, id),
        isNotNull(deliveries.deliveredAt),
        notInArray(deliveries.status, ["cancelled", "finished"]),
      ),
    )
    .returning();
  return row;
}

export async function prepareDelivery(id: string) {
  const [row] = await db
    .update(deliveries)
    .set({ status: "prepared", preparedAt: new Date() })
    .where(and(eq(deliveries.code, id), eq(deliveries.status, "pending")))
    .returning();
  return row;
}
