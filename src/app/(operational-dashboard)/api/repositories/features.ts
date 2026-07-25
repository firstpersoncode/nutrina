import "server-only";
import { and, count, eq, ne, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { features } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

export type FeatureRow = typeof features.$inferSelect;

const SORT_COLUMNS = {
  title: features.title,
  slug: features.slug,
  createdAt: features.createdAt,
} as const;

const STATUSES = ["draft", "published", "archived"] as const;

export interface FeatureListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string };
}

export async function listFeatures(input: FeatureListInput): Promise<Paginated<FeatureRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;

  const conditions = [
    ilikeAny([features.title, features.slug], input.q),
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(features.status, status as (typeof STATUSES)[number])
      : undefined,
  ].filter(Boolean) as SQL[];
  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(features)
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(features)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getFeature(id: string): Promise<FeatureRow | null> {
  const [row] = await db.select().from(features).where(eq(features.id, id)).limit(1);
  return row ?? null;
}

export async function findFeatureBySlug(slug: string): Promise<FeatureRow | null> {
  const [row] = await db
    .select()
    .from(features)
    .where(eq(features.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function findFeatureBySlugExcluding(
  slug: string,
  id: string,
): Promise<FeatureRow | null> {
  const [row] = await db
    .select()
    .from(features)
    .where(and(eq(features.slug, slug), ne(features.id, id)))
    .limit(1);
  return row ?? null;
}

export async function createFeature(
  values: typeof features.$inferInsert,
): Promise<FeatureRow> {
  const [row] = await db.insert(features).values(values).returning();
  return row;
}

export async function updateFeature(
  id: string,
  body: Partial<typeof features.$inferInsert>,
): Promise<FeatureRow | null> {
  const [row] = await db
    .update(features)
    .set(body)
    .where(eq(features.id, id))
    .returning();
  return row ?? null;
}

export async function deleteFeature(id: string): Promise<void> {
  await db.delete(features).where(eq(features.id, id));
}

export async function publishFeature(
  id: string,
  adminSub: string,
  unpublish: boolean,
): Promise<FeatureRow | null> {
  const [row] = await db
    .update(features)
    .set(
      unpublish
        ? { status: "draft", publishedAt: null, publishedBy: null }
        : { status: "published", publishedAt: new Date(), publishedBy: adminSub },
    )
    .where(eq(features.id, id))
    .returning();
  return row ?? null;
}
