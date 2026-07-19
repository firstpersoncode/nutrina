import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { addresses, customers } from "@/db/schema";

export type CustomerRow = typeof customers.$inferSelect;
export type AddressRow = typeof addresses.$inferSelect;

// Layer 1 — Redis cache (user-scoped by id). Tagged `customer:{id}` for
// granular purge on this customer's mutations + `customers` collection.
export const findCustomerById = cache(
  cacheKeys.customer.byId,
  cacheTtl.customer,
  async (id: string) => {
    return db.query.customers.findFirst({
      where: eq(customers.id, id),
      with: { addresses: true },
    });
  },
  (args) => [cacheTags.customers, cacheTags.customer(args[0])],
);

// Token → id lookup (auth/lead flow). Collection-tagged only, since
// invalidation runs by id, not token.
export const findCustomerByToken = cache(
  cacheKeys.customer.byToken,
  cacheTtl.customer,
  async (token: string) => {
    const [row] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.leadToken, token))
      .limit(1);
    return row ?? null;
  },
  [cacheTags.customers],
);

export async function findCustomerByEmailClash(email: string, excludeId: string) {
  const [row] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.email, email), ne(customers.id, excludeId)))
    .limit(1);
  return row ?? null;
}

export async function updateCustomer(
  id: string,
  data: { name?: string; email?: string; phone?: string },
) {
  await db.update(customers).set(data).where(eq(customers.id, id));
}

export async function findCustomerByEmail(email: string) {
  const [row] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.email, email))
    .limit(1);
  return row ?? null;
}

export async function createCustomer(data: {
  name: string;
  email: string;
  phone: string;
}) {
  const [row] = await db
    .insert(customers)
    .values(data)
    .returning({ id: customers.id });
  return row.id;
}

export async function findCustomerPhone(customerId: string) {
  const [row] = await db
    .select({ phone: customers.phone, name: customers.name })
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  return row ?? null;
}

export async function listAddressesForOwner(ownerId: string) {
  return db.select({ id: addresses.id }).from(addresses).where(eq(addresses.ownerId, ownerId));
}

export async function createAddress(data: {
  ownerId: string;
  province: string;
  city: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  contact?: string | null;
  isPrimary: boolean;
}) {
  const [row] = await db.insert(addresses).values(data).returning();
  return row;
}

export async function findOwnedAddress(customerId: string, id: string) {
  const [row] = await db
    .select({ id: addresses.id })
    .from(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.ownerId, customerId)))
    .limit(1);
  return row ?? null;
}

export async function updateAddress(
  id: string,
  data: Partial<{
    province: string;
    city: string;
    address: string;
    lat: number | null;
    lng: number | null;
    contact: string | null;
  }>,
) {
  const [row] = await db
    .update(addresses)
    .set(data)
    .where(eq(addresses.id, id))
    .returning();
  return row;
}

export async function deleteAddress(id: string) {
  await db.delete(addresses).where(eq(addresses.id, id));
}

export async function setPrimaryAddress(ownerId: string, id: string) {
  await db.update(addresses).set({ isPrimary: false }).where(eq(addresses.ownerId, ownerId));
  await db.update(addresses).set({ isPrimary: true }).where(eq(addresses.id, id));
}
