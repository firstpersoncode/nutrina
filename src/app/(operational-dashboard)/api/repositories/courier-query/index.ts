import type { SQL } from "drizzle-orm";
import { couriers } from "@/db/schema";
import { ilikeAny, orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

const SORT_COLUMNS = {
  name: couriers.name,
  createdAt: couriers.createdAt,
} as const;

export interface CourierListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
}

export function buildCourierListQuery(input: CourierListInput): {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: keyof typeof SORT_COLUMNS;
} {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  return {
    where: ilikeAny([couriers.name, couriers.phone], input.q),
    orderBy: orderClause(SORT_COLUMNS[sortColumn], input.order),
    limit: input.pageSize,
    offset: (input.page - 1) * input.pageSize,
    sortColumn,
  };
}
