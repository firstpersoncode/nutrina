import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { resolveRowsLocale } from "@/app/(customer-facing)/lib/translate";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs, products, promos } from "@/db/schema";
import type { PublicBlog, PublicProduct, PublicPromo } from "@/app/(customer-facing)/lib/types";

export interface SearchResults {
  products: PublicProduct[];
  promos: PublicPromo[];
  blogs: PublicBlog[];
}

export const searchPublic = cache(
  cacheKeys.search.q,
  cacheTtl.search,
  async (q: string, locale: string, defaultLocale: string): Promise<SearchResults> => {
    const term = q.trim();
    if (!term) return { products: [], promos: [], blogs: [] };
    const like = `%${term}%`;
    const [prod, promo, blog] = await Promise.all([
      db.select().from(products).where(and(eq(products.status, "active"), sql`${products.title} ILIKE ${like}`)).limit(12),
      db.select().from(promos).where(and(eq(promos.status, "active"), sql`(${promos.title} ILIKE ${like} OR ${promos.code} ILIKE ${like})`)).limit(12),
      db.select().from(blogs).where(and(eq(blogs.status, "published"), sql`${blogs.title} ILIKE ${like}`)).limit(12),
    ]);
    return {
      products: resolveRowsLocale(prod as unknown as Record<string, unknown>[], locale, defaultLocale) as PublicProduct[],
      promos: resolveRowsLocale(promo as unknown as Record<string, unknown>[], locale, defaultLocale) as PublicPromo[],
      blogs: resolveRowsLocale(blog as unknown as Record<string, unknown>[], locale, defaultLocale) as PublicBlog[],
    };
  },
  [cacheTags.search],
);
