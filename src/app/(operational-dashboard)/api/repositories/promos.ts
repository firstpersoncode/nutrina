import "server-only";
import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, promos } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { buildPromoListQuery, type PromoListInput } from "./promo-query";

export type PromoRow = typeof promos.$inferSelect;

export async function listPromos(
  input: PromoListInput,
): Promise<Paginated<PromoRow>> {
  const plan = buildPromoListQuery(input);
  const rows = await db
    .select()
    .from(promos)
    .where(plan.where)
    .orderBy(plan.orderBy)
    .limit(plan.limit)
    .offset(plan.offset);
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(promos)
    .where(plan.where);
  return paginated(rows, total, input.page, input.pageSize);
}

export async function getPromo(id: string) {
  const [row] = await db.select().from(promos).where(eq(promos.id, id)).limit(1);
  return row ?? null;
}

export async function createPromo(
  values: typeof promos.$inferInsert,
): Promise<PromoRow> {
  const [row] = await db.insert(promos).values(values).returning();
  return row;
}

export async function updatePromo(
  id: string,
  body: Partial<typeof promos.$inferInsert>,
): Promise<PromoRow | null> {
  const [row] = await db
    .update(promos)
    .set(body)
    .where(eq(promos.id, id))
    .returning();
  return row ?? null;
}

export async function countActiveOrdersByPromo(promoId: string): Promise<number> {
  const [{ value }] = await db
    .select({ value: count() })
    .from(orders)
    .where(and(eq(orders.promoId, promoId), inArray(orders.status, ["pending", "active"])));
  return value;
}

export async function deletePromo(id: string): Promise<{ id: string } | null> {
  const [row] = await db
    .delete(promos)
    .where(eq(promos.id, id))
    .returning({ id: promos.id });
  return row ?? null;
}
