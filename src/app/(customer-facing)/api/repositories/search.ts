import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs, products, promos } from "@/db/schema";
import type { PublicBlog, PublicProduct, PublicPromo } from "./types";

export interface SearchResults {
  products: PublicProduct[];
  promos: PublicPromo[];
  blogs: PublicBlog[];
}

export async function searchPublic(q: string): Promise<SearchResults> {
  const term = q.trim();
  if (!term) return { products: [], promos: [], blogs: [] };
  const like = `%${term}%`;
  const [prod, promo, blog] = await Promise.all([
    db.select().from(products).where(and(eq(products.status, "active"), sql`${products.title} ILIKE ${like}`)).limit(12),
    db.select().from(promos).where(and(eq(promos.status, "active"), sql`(${promos.title} ILIKE ${like} OR ${promos.code} ILIKE ${like})`)).limit(12),
    db.select().from(blogs).where(and(eq(blogs.status, "published"), sql`${blogs.title} ILIKE ${like}`)).limit(12),
  ]);
  return { products: prod, promos: promo, blogs: blog };
}
