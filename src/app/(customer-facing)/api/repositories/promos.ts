import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { and, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { products, promos } from "@/db/schema";
import type { PublicPromo } from "./types";

export const getPublicPromo = withCache(
  "catalog:promo-by-code",
  async (code: string): Promise<PublicPromo | null> => {
    const [row] = await db.select().from(promos).where(eq(promos.code, code)).limit(1);
    return row ?? null;
  },
);

export const listActivePromos = withCache(
  "catalog:list-promos",
  async (input: {
    page: number;
    pageSize: number;
    label?: string;
  }): Promise<Paginated<PublicPromo>> => {
    const conditions: SQL[] = [eq(promos.status, "active")];
    if (input.label) conditions.push(sql`${promos.labels} @> ${JSON.stringify([input.label])}::jsonb`);
    const where = and(...conditions);
    const rows = await db
      .select()
      .from(promos)
      .where(where)
      .orderBy(desc(promos.createdAt))
      .limit(input.pageSize)
      .offset((input.page - 1) * input.pageSize);
    const [{ value: total }] = await db
      .select({ value: sql<number>`count(*)::int` })
      .from(promos)
      .where(where);
    return paginated(rows, total, input.page, input.pageSize);
  },
);

export const getActivePromoLabels = withCache(
  "catalog:promo-labels",
  async (): Promise<string[]> => {
    const rows = await db
      .select({ labels: promos.labels })
      .from(promos)
      .where(eq(promos.status, "active"));
    const set = new Set<string>();
    for (const r of rows) for (const l of r.labels) set.add(l);
    return Array.from(set).sort();
  },
);

export const productsForPromo = withCache(
  "catalog:products-for-promo",
  async (promoId: string): Promise<{ id: string; code: string | null; title: string }[]> => {
    return db
      .select({ id: products.id, code: products.code, title: products.title })
      .from(products)
      .where(and(eq(products.status, "active"), eq(products.promoId, promoId)));
  },
);

export async function findActivePromoByIds(promoIds: string[]) {
  const [row] = await db
    .select()
    .from(promos)
    .where(and(inArray(promos.id, promoIds), eq(promos.status, "active")))
    .limit(1);
  return row ?? null;
}