import "server-only";
import { and, desc, eq, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { blogs, pages, products, promos } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { getSiteConfig } from "@/app/(customer-facing)/lib/site-config";

export type PublicProduct = typeof products.$inferSelect;
export type PublicPromo = typeof promos.$inferSelect;
export type PublicBlog = typeof blogs.$inferSelect;
export type PublicPage = typeof pages.$inferSelect;

/* cms pages */

/** Fetch a published CMS page by its slug (null if missing/unpublished). */
export async function getPublicPageBySlug(slug: string): Promise<PublicPage | null> {
  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.status, "published")))
    .limit(1);
  return row ?? null;
}
// A product with its directly-applied promo (if any) resolved.
export type ProductWithPromo = PublicProduct & { promo: PublicPromo | null };

/* products */

export async function listActiveProducts(input: {
  page: number;
  pageSize: number;
  labels?: string[];
  promoCode?: string;
  q?: string;
}): Promise<Paginated<ProductWithPromo>> {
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
    // Promo → products is now a direct relation (products.promoId).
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
}

export async function getActiveProductLabels(): Promise<string[]> {
  const rows = await db
    .select({ labels: products.labels })
    .from(products)
    .where(eq(products.status, "active"));
  const set = new Set<string>();
  for (const r of rows) for (const l of r.labels) set.add(l);
  return Array.from(set).sort();
}

export async function getPublicProduct(code: string): Promise<ProductWithPromo | null> {
  const row = await db.query.products.findFirst({
    where: and(eq(products.code, code), eq(products.status, "active")),
    with: { promo: true },
  });
  return row ?? null;
}

/** Active promo directly applied to a product (null if none or inactive). */
export function activePromoOf(product: ProductWithPromo): PublicPromo | null {
  return product.promo && product.promo.status === "active" ? product.promo : null;
}

/** Active products carrying a given promo (for the promo detail CTA). */
export async function productsForPromo(
  promoId: string,
): Promise<{ id: string; code: string | null; title: string }[]> {
  return db
    .select({ id: products.id, code: products.code, title: products.title })
    .from(products)
    .where(and(eq(products.status, "active"), eq(products.promoId, promoId)));
}

export async function relatedProducts(ids: string[]): Promise<PublicProduct[]> {
  if (!ids.length) return [];
  return db
    .select()
    .from(products)
    .where(and(eq(products.status, "active"), inArray(products.id, ids)));
}

/* promos */

export async function listActivePromos(input: {
  page: number;
  pageSize: number;
  label?: string;
}): Promise<Paginated<PublicPromo>> {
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
}

export async function getActivePromoLabels(): Promise<string[]> {
  const rows = await db
    .select({ labels: promos.labels })
    .from(promos)
    .where(eq(promos.status, "active"));
  const set = new Set<string>();
  for (const r of rows) for (const l of r.labels) set.add(l);
  return Array.from(set).sort();
}

export async function getPublicPromo(id: string): Promise<PublicPromo | null> {
  const [row] = await db.select().from(promos).where(eq(promos.id, id)).limit(1);
  return row ?? null;
}

/* blogs */

export async function listPublishedBlogs(input: {
  page: number;
  pageSize: number;
}): Promise<Paginated<PublicBlog>> {
  const where = and(eq(blogs.status, "published"), isNotNull(blogs.publishedAt));
  const rows = await db
    .select()
    .from(blogs)
    .where(where)
    .orderBy(desc(blogs.publishedAt))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);
  const [{ value: total }] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(blogs)
    .where(where);
  return paginated(rows, total, input.page, input.pageSize);
}

export async function getPublicBlog(id: string): Promise<PublicBlog | null> {
  const [row] = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.id, id), eq(blogs.status, "published")))
    .limit(1);
  return row ?? null;
}

/* search */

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

/* resolved landing content */

export interface ResolvedContent {
  heroBanners: { image: string; title?: string; href?: string }[];
  featuredProducts: PublicProduct[];
  featuredPromos: PublicPromo[];
  sectionProducts: PublicProduct[];
  sectionPromos: PublicPromo[];
  featuredBlogs: PublicBlog[];
}

// Content config stores user-facing CODES (not ids); resolve by code.
async function productsByCodes(codes: string[]) {
  if (!codes.length) return [];
  return db.select().from(products).where(inArray(products.code, codes));
}
async function promosByCodes(codes: string[]) {
  if (!codes.length) return [];
  return db.select().from(promos).where(inArray(promos.code, codes));
}
async function blogsByCodes(codes: string[]) {
  if (!codes.length) return [];
  return db.select().from(blogs).where(inArray(blogs.code, codes));
}

export async function getResolvedContent(): Promise<ResolvedContent> {
  const cfg = await getSiteConfig();
  const [featuredProducts, featuredPromos, sectionProducts, sectionPromos, featuredBlogs] =
    await Promise.all([
      productsByCodes(cfg.featuredProducts),
      promosByCodes(cfg.featuredPromos),
      productsByCodes(cfg.sectionProducts),
      promosByCodes(cfg.sectionPromos),
      blogsByCodes(cfg.featuredBlogs),
    ]);
  return { heroBanners: cfg.heroBanners, featuredProducts, featuredPromos, sectionProducts, sectionPromos, featuredBlogs };
}
