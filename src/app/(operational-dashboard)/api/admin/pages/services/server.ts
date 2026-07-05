import "server-only";
import { and, count, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/lib/query";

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
