import "server-only";
import { and, asc, eq, inArray, isNotNull, isNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { addresses, customers, deliveries, orders } from "@/db/schema";

export interface CourierDelivery {
  id: string;
  code: string | null;
  orderId: string;
  status: string;
  deliveryAddress: string;
  lat: number | null;
  lng: number | null;
  scheduledAt: Date | null;
  preparedAt: Date | null;
  pickedAt: Date | null;
  deliveredAt: Date | null;
  customerName: string;
  customerPhone: string;
}

// Delivery address is derived from the order customer's PRIMARY address.
const primaryAddressJoin = and(
  eq(addresses.ownerId, customers.id),
  eq(addresses.isPrimary, true),
);

const SELECT = {
  id: deliveries.id,
  code: deliveries.code,
  orderId: deliveries.orderId,
  status: deliveries.status,
  deliveryAddress: sql<string>`concat_ws(', ', ${addresses.address}, ${addresses.city}, ${addresses.province})`,
  lat: addresses.lat,
  lng: addresses.lng,
  scheduledAt: deliveries.scheduledAt,
  preparedAt: deliveries.preparedAt,
  pickedAt: deliveries.pickedAt,
  deliveredAt: deliveries.deliveredAt,
  customerName: customers.name,
  customerPhone: customers.phone,
};

/** The courier's current active (picked, not finished) delivery, if any. */
export async function getActiveDelivery(
  courierId: string,
): Promise<CourierDelivery | null> {
  const [row] = await db
    .select(SELECT)
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(addresses, primaryAddressJoin)
    .where(
      and(
        eq(deliveries.pickedBy, courierId),
        inArray(deliveries.status, ["picked", "delivered"]),
      ),
    )
    .limit(1);
  return row ?? null;
}

/** Top-5 prepared, unpicked, incoming deliveries sorted by closest time. */
export async function getIncomingDeliveries(): Promise<CourierDelivery[]> {
  return db
    .select(SELECT)
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(addresses, primaryAddressJoin)
    .where(
      and(
        eq(deliveries.status, "prepared"),
        isNotNull(deliveries.preparedAt),
        isNull(deliveries.pickedBy),
        ne(orders.status, "cancelled"),
      ),
    )
    .orderBy(asc(deliveries.scheduledAt))
    .limit(5);
}

export interface DeliveryScreen {
  active: CourierDelivery | null;
  incoming: CourierDelivery[];
}

export async function getDeliveryScreen(
  courierId: string,
): Promise<DeliveryScreen> {
  const active = await getActiveDelivery(courierId);
  // While a delivery is active, the incoming list is hidden.
  const incoming = active ? [] : await getIncomingDeliveries();
  return { active, incoming };
}
