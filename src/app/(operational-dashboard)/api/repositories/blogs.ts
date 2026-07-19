import "server-only";
import { and, count, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

export type BlogRow = typeof blogs.$inferSelect;

const SORT_COLUMNS = {
  title: blogs.title,
  createdAt: blogs.createdAt,
  publishedAt: blogs.publishedAt,
} as const;

const STATUSES = ["draft", "published", "archived"] as const;

export interface BlogListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string; label?: string };
}

export async function listBlogs(
  input: BlogListInput,
): Promise<Paginated<BlogRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const label = input.filters?.label;

  const conditions = [
    ilikeAny([blogs.title, blogs.description], input.q),
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(blogs.status, status as (typeof STATUSES)[number])
      : undefined,
    label ? sql`${blogs.labels} @> ${JSON.stringify([label])}::jsonb` : undefined,
  ].filter(Boolean) as SQL[];

  const where = conditions.length ? and(...conditions) : undefined;

  const rows = await db
    .select()
    .from(blogs)
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(blogs)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getBlog(id: string) {
  const [row] = await db.select().from(blogs).where(eq(blogs.id, id)).limit(1);
  return row ?? null;
}

export async function createBlog(
  values: typeof blogs.$inferInsert,
): Promise<BlogRow> {
  const [row] = await db.insert(blogs).values(values).returning();
  return row;
}

export async function updateBlog(
  id: string,
  body: Partial<typeof blogs.$inferInsert>,
): Promise<BlogRow | null> {
  const [row] = await db
    .update(blogs)
    .set(body)
    .where(eq(blogs.id, id))
    .returning();
  return row ?? null;
}

export async function deleteBlog(
  id: string,
): Promise<{ id: string } | null> {
  const [row] = await db
    .delete(blogs)
    .where(eq(blogs.id, id))
    .returning({ id: blogs.id });
  return row ?? null;
}

export async function publishBlog(
  id: string,
  adminSub: string,
  unpublish: boolean,
): Promise<BlogRow | null> {
  const [row] = await db
    .update(blogs)
    .set(
      unpublish
        ? { status: "draft", publishedAt: null, publishedBy: null }
        : { status: "published", publishedAt: new Date(), publishedBy: adminSub },
    )
    .where(eq(blogs.id, id))
    .returning();
  return row ?? null;
}
