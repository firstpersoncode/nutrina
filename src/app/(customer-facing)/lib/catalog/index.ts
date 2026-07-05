import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { and, desc, eq, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { blogs, pages, products, promos } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";

// Data-cache layer: public catalog reads are served from Redis via
// lib/cache withCache — invalidated only when actual writes are detected.
// Writer modules and the database itself contain no cache code at all.
// NOTE: cached values are JSON-serialized — Date fields come back as strings.

export type PublicProduct = typeof products.$inferSelect;
export type PublicPromo = typeof promos.$inferSelect;
export type PublicBlog = typeof blogs.$inferSelect;
export type PublicPage = typeof pages.$inferSelect;

/* cms pages */

// Entity references inside page content are stored self-describing by the
// admin form builder: { __entity: kind, codes: [...] }. Resolution walks the
// content and attaches the full records as `items` (active/published only).
export type EntityKind = "products" | "promos" | "blogs";
export interface EntityRef<T = unknown> {
  __entity: EntityKind;
  codes: string[];
  items: T[];
}

function isEntityRef(v: unknown): v is { __entity: EntityKind; codes: string[] } {
  return (
    !!v &&
    typeof v === "object" &&
    "__entity" in v &&
    Array.isArray((v as { codes?: unknown }).codes)
  );
}

function sortByCodes<T extends { code: string | null }>(rows: T[], codes: string[]): T[] {
  const order = new Map(codes.map((c, i) => [c, i]));
  return [...rows].sort(
    (a, b) => (order.get(a.code ?? "") ?? codes.length) - (order.get(b.code ?? "") ?? codes.length),
  );
}

async function fetchEntities(kind: EntityKind, codes: string[]): Promise<unknown[]> {
  if (!codes.length) return [];
  if (kind === "products") {
    const rows = await db.query.products.findMany({
      where: and(eq(products.status, "active"), inArray(products.code, codes)),
      with: { promo: true },
    });
    return sortByCodes(rows, codes);
  }
  if (kind === "promos") {
    const rows = await db
      .select()
      .from(promos)
      .where(and(eq(promos.status, "active"), inArray(promos.code, codes)));
    return sortByCodes(rows, codes);
  }
  const rows = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.status, "published"), inArray(blogs.code, codes)));
  return sortByCodes(rows, codes);
}

async function resolveEntityRefs(node: unknown): Promise<unknown> {
  if (Array.isArray(node)) return Promise.all(node.map(resolveEntityRefs));
  if (node && typeof node === "object") {
    if (isEntityRef(node)) {
      return { ...node, items: await fetchEntities(node.__entity, node.codes) };
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) out[k] = await resolveEntityRefs(v);
    return out;
  }
  return node;
}

/**
 * Fetch a published CMS page by its slug (null if missing/unpublished).
 * Entity references in the content come back resolved (`items` attached).
 */
export const getPublicPageBySlug = withCache(
  "catalog:page-by-slug",
  async (slug: string): Promise<PublicPage | null> => {
    const [row] = await db
      .select()
      .from(pages)
      .where(and(eq(pages.slug, slug), eq(pages.status, "published")))
      .limit(1);
    if (!row) return null;
    const content = (await resolveEntityRefs(row.content)) as PublicPage["content"];
    return { ...row, content };
  },
);

/** Fetch a published CMS blog page by its slug (null if missing/unpublished). */
export const getPublicBlogBySlug = withCache(
  "catalog:blog-by-slug",
  async (slug: string): Promise<PublicBlog | null> => {
    const [row] = await db
      .select()
      .from(blogs)
      .where(and(eq(blogs.slug, slug), eq(blogs.status, "published")))
      .limit(1);
    if (!row) return null;
    const content = (await resolveEntityRefs(row.content)) as PublicBlog["content"];
    return { ...row, content };
  },
);
// A product with its directly-applied promo (if any) resolved.
export type ProductWithPromo = PublicProduct & { promo: PublicPromo | null };

/* products */

export const listActiveProducts = withCache(
  "catalog:list-products",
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
  },
);

export const getActiveProductLabels = withCache(
  "catalog:product-labels",
  async (): Promise<string[]> => {
    const rows = await db
      .select({ labels: products.labels })
      .from(products)
      .where(eq(products.status, "active"));
    const set = new Set<string>();
    for (const r of rows) for (const l of r.labels) set.add(l);
    return Array.from(set).sort();
  },
);

export const getPublicProduct = withCache(
  "catalog:product-by-code",
  async (code: string): Promise<ProductWithPromo | null> => {
    const row = await db.query.products.findFirst({
      where: and(eq(products.code, code), eq(products.status, "active")),
      with: { promo: true },
    });
    return row ?? null;
  },
);

/** Active promo directly applied to a product (null if none or inactive). */
export function activePromoOf(product: ProductWithPromo): PublicPromo | null {
  return product.promo && product.promo.status === "active" ? product.promo : null;
}

/** Active products carrying a given promo (for the promo detail CTA). */
export const productsForPromo = withCache(
  "catalog:products-for-promo",
  async (promoId: string): Promise<{ id: string; code: string | null; title: string }[]> => {
    return db
      .select({ id: products.id, code: products.code, title: products.title })
      .from(products)
      .where(and(eq(products.status, "active"), eq(products.promoId, promoId)));
  },
);

export const relatedProducts = withCache(
  "catalog:related-products",
  async (ids: string[]): Promise<PublicProduct[]> => {
    if (!ids.length) return [];
    return db
      .select()
      .from(products)
      .where(and(eq(products.status, "active"), inArray(products.id, ids)));
  },
);

/* promos */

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

export const getPublicPromo = withCache(
  "catalog:promo-by-code",
  async (code: string): Promise<PublicPromo | null> => {
    const [row] = await db.select().from(promos).where(eq(promos.code, code)).limit(1);
    return row ?? null;
  },
);

/* blogs */

export const listPublishedBlogs = withCache(
  "catalog:list-blogs",
  async (input: { page: number; pageSize: number }): Promise<Paginated<PublicBlog>> => {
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
  },
);

export const getPublicBlog = withCache(
  "catalog:blog-by-id",
  async (id: string): Promise<PublicBlog | null> => {
    const [row] = await db
      .select()
      .from(blogs)
      .where(and(eq(blogs.id, id), eq(blogs.status, "published")))
      .limit(1);
    return row ?? null;
  },
);

/* search */

export interface SearchResults {
  products: PublicProduct[];
  promos: PublicPromo[];
  blogs: PublicBlog[];
}

// Search stays uncached on purpose: arbitrary `q` values would create an
// unbounded cache keyspace for little hit-rate benefit.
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

