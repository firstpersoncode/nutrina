import { and, eq, type SQL } from "drizzle-orm";
import { orders } from "@/db/schema";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

const SORT_COLUMNS = {
  createdAt: orders.createdAt,
  total: orders.total,
  startsAt: orders.startsAt,
} as const;

const STATUSES = ["pending", "active", "completed", "cancelled"] as const;

export interface OrderListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  filters?: { status?: string };
}

export function buildOrderListQuery(input: OrderListInput): {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: keyof typeof SORT_COLUMNS;
} {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const conditions = [
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(orders.status, status as (typeof STATUSES)[number])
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
