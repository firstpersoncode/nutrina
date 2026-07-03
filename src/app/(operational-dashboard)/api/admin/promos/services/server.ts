import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { promos } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { buildPromoListQuery, type PromoListInput } from "../lib/promo-query";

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
