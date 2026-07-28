import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { blogs, products, promos } from "@/db/schema";
import { resolveRowsLocale } from "@/app/(customer-facing)/lib/translate";

export type EntityKind = "products" | "promos" | "blogs";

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

async function fetchEntities(
  kind: EntityKind,
  codes: string[],
  locale: string,
  defaultLocale: string,
): Promise<unknown[]> {
  if (!codes.length) return [];
  if (kind === "products") {
    const rows = await db.query.products.findMany({
      where: and(eq(products.status, "active"), inArray(products.code, codes)),
      with: { promo: true },
    });
    const resolved = resolveRowsLocale(rows as unknown as Record<string, unknown>[], locale, defaultLocale);
    return sortByCodes(resolved as { code: string | null }[], codes);
  }
  if (kind === "promos") {
    const rows = await db
      .select()
      .from(promos)
      .where(and(eq(promos.status, "active"), inArray(promos.code, codes)));
    const resolved = resolveRowsLocale(rows as unknown as Record<string, unknown>[], locale, defaultLocale);
    return sortByCodes(resolved as { code: string | null }[], codes);
  }
  const rows = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.status, "published"), inArray(blogs.code, codes)));
  const resolved = resolveRowsLocale(rows as unknown as Record<string, unknown>[], locale, defaultLocale);
  return sortByCodes(resolved as { code: string | null }[], codes);
}

/** Walk a content tree and resolve { __entity, codes } refs into full records. */
export async function resolveEntityRefs(
  node: unknown,
  locale: string,
  defaultLocale: string,
): Promise<unknown> {
  if (Array.isArray(node)) return Promise.all(node.map((n) => resolveEntityRefs(n, locale, defaultLocale)));
  if (node && typeof node === "object") {
    if (isEntityRef(node)) {
      return { ...node, items: await fetchEntities(node.__entity, node.codes, locale, defaultLocale) };
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) out[k] = await resolveEntityRefs(v, locale, defaultLocale);
    return out;
  }
  return node;
}
