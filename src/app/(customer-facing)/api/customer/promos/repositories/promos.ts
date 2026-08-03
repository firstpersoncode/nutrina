import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { resolveRowLocale, resolveRowsLocale } from "@/app/(customer-facing)/lib/translate";
import { and, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { products, promos } from "@/db/schema";
import type { PublicPromo } from "@/app/(customer-facing)/lib/types";

export const getPublicPromo = cache(
  cacheKeys.promo.byCode,
  cacheTtl.promo,
  async (code: string, locale: string, defaultLocale: string): Promise<PublicPromo | null> => {
    const [row] = await db.select().from(promos).where(eq(promos.code, code)).limit(1);
    if (!row) return null;
    return resolveRowLocale(row as unknown as Record<string, unknown>, locale, defaultLocale) as PublicPromo;
  },
  (args) => [cacheTags.promos, cacheTags.promo(args[0])],
);

export const listActivePromos = cache(
  cacheKeys.promo.list,
  cacheTtl.promo,
  async (input: {
    page: number;
    pageSize: number;
    label?: string;
    locale: string;
    defaultLocale: string;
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
    const resolvedRows = resolveRowsLocale(
      rows as unknown as Record<string, unknown>[],
      input.locale,
      input.defaultLocale,
    ) as PublicPromo[];
    return paginated(resolvedRows, total, input.page, input.pageSize);
  },
  [cacheTags.promos],
);

export const getActivePromoLabels = cache(
  cacheKeys.promo.labels,
  cacheTtl.promo,
  async (): Promise<string[]> => {
    const rows = await db
      .select({ labels: promos.labels })
      .from(promos)
      .where(eq(promos.status, "active"));
    const set = new Set<string>();
    for (const r of rows) for (const l of r.labels) set.add(l);
    return Array.from(set).sort();
  },
  [cacheTags.promos],
);

export const productsForPromo = cache(
  cacheKeys.promo.productsForPromo,
  cacheTtl.promo,
  async (promoId: string): Promise<{ id: string; code: string | null; title: string }[]> => {
    return db
      .select({ id: products.id, code: products.code, title: products.title })
      .from(products)
      .where(and(eq(products.status, "active"), eq(products.promoId, promoId)));
  },
  (args) => [cacheTags.promos, cacheTags.products],
);

export async function findActivePromoByIds(promoIds: string[]) {
  const [row] = await db
    .select()
    .from(promos)
    .where(and(inArray(promos.id, promoIds), eq(promos.status, "active")))
    .limit(1);
  return row ?? null;
}
