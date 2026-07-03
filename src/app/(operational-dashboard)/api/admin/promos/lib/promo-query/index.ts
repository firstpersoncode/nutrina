import { and, eq, sql, type SQL } from "drizzle-orm";
import { promos } from "@/db/schema";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/lib/query";

const SORT_COLUMNS = {
  title: promos.title,
  code: promos.code,
  createdAt: promos.createdAt,
  endsAt: promos.endsAt,
} as const;

export interface PromoListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { label?: string; status?: string };
}

const STATUSES = ["draft", "active", "expired", "archived"] as const;

export function buildPromoListQuery(input: PromoListInput): {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: keyof typeof SORT_COLUMNS;
} {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const label = input.filters?.label;
  const status = input.filters?.status;

  const conditions = [
    ilikeAny([promos.title, promos.code], input.q),
    label
      ? sql`${promos.labels} @> ${JSON.stringify([label])}::jsonb`
      : undefined,
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(promos.status, status as (typeof STATUSES)[number])
      : undefined,
  ].filter(Boolean) as SQL[];

  return {
    where: conditions.length ? and(...conditions) : undefined,
    orderBy: orderClause(SORT_COLUMNS[sortColumn], input.order),
    limit: input.pageSize,
    offset: (input.page - 1) * input.pageSize,
    sortColumn,
  };
}
