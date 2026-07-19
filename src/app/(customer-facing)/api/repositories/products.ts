import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { and, desc, eq, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { products, promos } from "@/db/schema";
import type { ProductWithPromo, PublicProduct } from "./types";

export const getPublicProduct = cache(
  cacheKeys.product.byCode,
  cacheTtl.product,
  async (code: string): Promise<ProductWithPromo | null> => {
    const row = await db.query.products.findFirst({
      where: and(eq(products.code, code), eq(products.status, "active")),
      with: { promo: true },
    });
    return row ?? null;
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
    return paginated(rows, total, input.page, input.pageSize);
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
  async (ids: string[]): Promise<PublicProduct[]> => {
    if (!ids.length) return [];
    return db
      .select()
      .from(products)
      .where(and(eq(products.status, "active"), inArray(products.id, ids)));
  },
  [cacheTags.products],
);

export async function findActiveProductsByIds(ids: string[]) {
  return db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.status, "active")));
}
