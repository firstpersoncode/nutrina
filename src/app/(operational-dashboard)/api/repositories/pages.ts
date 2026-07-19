import "server-only";
import { and, count, eq, ne, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

export type PageRow = typeof pages.$inferSelect;

const SORT_COLUMNS = {
  title: pages.title,
  slug: pages.slug,
  createdAt: pages.createdAt,
} as const;

const STATUSES = ["draft", "published", "archived"] as const;

export interface PageListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string };
}

export async function listPages(input: PageListInput): Promise<Paginated<PageRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;

  const conditions = [
    ilikeAny([pages.title, pages.slug], input.q),
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(pages.status, status as (typeof STATUSES)[number])
      : undefined,
  ].filter(Boolean) as SQL[];
  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(pages)
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(pages)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getPage(id: string): Promise<PageRow | null> {
  const [row] = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
  return row ?? null;
}

export async function findPageBySlug(slug: string): Promise<PageRow | null> {
  const [row] = await db
    .select()
    .from(pages)
    .where(eq(pages.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function findPageBySlugExcluding(
  slug: string,
  id: string,
): Promise<PageRow | null> {
  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), ne(pages.id, id)))
    .limit(1);
  return row ?? null;
}

export async function createPage(
  values: typeof pages.$inferInsert,
): Promise<PageRow> {
  const [row] = await db.insert(pages).values(values).returning();
  return row;
}

export async function updatePage(
  id: string,
  body: Partial<typeof pages.$inferInsert>,
): Promise<PageRow | null> {
  const [row] = await db
    .update(pages)
    .set(body)
    .where(eq(pages.id, id))
    .returning();
  return row ?? null;
}

export async function deletePage(id: string): Promise<void> {
  await db.delete(pages).where(eq(pages.id, id));
}

export async function publishPage(
  id: string,
  adminSub: string,
  unpublish: boolean,
): Promise<PageRow | null> {
  const [row] = await db
    .update(pages)
    .set(
      unpublish
        ? { status: "draft", publishedAt: null, publishedBy: null }
        : { status: "published", publishedAt: new Date(), publishedBy: adminSub },
    )
    .where(eq(pages.id, id))
    .returning();
  return row ?? null;
}
