import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { resolveRowLocale, resolveRowsLocale } from "@/app/(customer-facing)/lib/translate";
import { and, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { products, promos } from "@/db/schema";
import type { ProductWithPromo, PublicProduct } from "@/app/(customer-facing)/lib/types";

export const getPublicProduct = cache(
  cacheKeys.product.byCode,
  cacheTtl.product,
  async (code: string, locale: string, defaultLocale: string): Promise<ProductWithPromo | null> => {
    const row = await db.query.products.findFirst({
      where: and(eq(products.code, code), eq(products.status, "active")),
      with: { promo: true },
    });
    if (!row) return null;
    return resolveRowLocale(row as unknown as Record<string, unknown>, locale, defaultLocale) as ProductWithPromo;
  },
  (args) => [cacheTags.products, cacheTags.product(args[0])],
);

export const listActiveProducts = cache(
  cacheKeys.product.list,
  cacheTtl.product,
  async (input: {
    page: number;
    pageSize: number;
    labels?: string[];
    promoCode?: string;
    q?: string;
    locale: string;
    defaultLocale: string;
  }): Promise<Paginated<ProductWithPromo>> => {
    const conditions: SQL[] = [eq(products.status, "active")];

    const term = input.q?.trim();
    if (term) conditions.push(sql`${products.title} ILIKE ${`%${term}%`}`);

    if (input.labels?.length) {
      const labelConds = input.labels.map(
        (l) => sql`${products.labels} @> ${JSON.stringify([l])}::jsonb`,
      );
      const anyLabel = labelConds.length === 1 ? labelConds[0] : or(...labelConds);
      if (anyLabel) conditions.push(anyLabel);
    }

    if (input.promoCode) {
      const [promo] = await db
        .select({ id: promos.id })
        .from(promos)
        .where(eq(promos.code, input.promoCode))
        .limit(1);
      if (!promo) return paginated([], 0, input.page, input.pageSize);
      conditions.push(eq(products.promoId, promo.id));
    }

    const where = and(...conditions);
    const rows = await db.query.products.findMany({
      where,
      with: { promo: true },
      orderBy: desc(products.createdAt),
      limit: input.pageSize,
      offset: (input.page - 1) * input.pageSize,
    });
    const [{ value: total }] = await db
      .select({ value: sql<number>`count(*)::int` })
      .from(products)
      .where(where);
    const resolvedRows = resolveRowsLocale(
      rows as unknown as Record<string, unknown>[],
      input.locale,
      input.defaultLocale,
    ) as ProductWithPromo[];
    return paginated(resolvedRows, total, input.page, input.pageSize);
  },
  [cacheTags.products],
);

export const getActiveProductLabels = cache(
  cacheKeys.product.labels,
  cacheTtl.product,
  async (): Promise<string[]> => {
    const rows = await db
      .select({ labels: products.labels })
      .from(products)
      .where(eq(products.status, "active"));
    const set = new Set<string>();
    for (const r of rows) for (const l of r.labels) set.add(l);
    return Array.from(set).sort();
  },
  [cacheTags.products],
);

export const relatedProducts = cache(
  cacheKeys.product.related,
  cacheTtl.product,
  async (ids: string[], locale: string, defaultLocale: string): Promise<PublicProduct[]> => {
    if (!ids.length) return [];
    const rows = await db
      .select()
      .from(products)
      .where(and(eq(products.status, "active"), inArray(products.id, ids)));
    return resolveRowsLocale(
      rows as unknown as Record<string, unknown>[],
      locale,
      defaultLocale,
    ) as PublicProduct[];
  },
  [cacheTags.products],
);

export async function findActiveProductsByIds(ids: string[]) {
  return db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.status, "active")));
}
