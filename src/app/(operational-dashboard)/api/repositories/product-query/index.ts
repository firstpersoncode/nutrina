import { and, eq, sql, type SQL } from "drizzle-orm";
import { products } from "@/db/schema";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

const SORT_COLUMNS = {
  title: products.title,
  price: products.price,
  createdAt: products.createdAt,
} as const;

export interface ProductListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { label?: string; status?: string };
}

/** jsonb array contains a given label. */
export function labelFilter(label?: string): SQL | undefined {
  if (!label) return undefined;
  return sql`${products.labels} @> ${JSON.stringify([label])}::jsonb`;
}

const STATUSES = ["draft", "active", "archived"] as const;
function statusFilter(status?: string): SQL | undefined {
  if (!status || !(STATUSES as readonly string[]).includes(status)) {
    return undefined;
  }
  return eq(products.status, status as (typeof STATUSES)[number]);
}

export function buildProductListQuery(input: ProductListInput): {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: keyof typeof SORT_COLUMNS;
} {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const conditions = [
    ilikeAny([products.title, products.description, products.code], input.q),
    labelFilter(input.filters?.label),
    statusFilter(input.filters?.status),
  ].filter(Boolean) as SQL[];

  return {
    where: conditions.length ? and(...conditions) : undefined,
    orderBy: orderClause(SORT_COLUMNS[sortColumn], input.order),
    limit: input.pageSize,
    offset: (input.page - 1) * input.pageSize,
    sortColumn,
  };
}
