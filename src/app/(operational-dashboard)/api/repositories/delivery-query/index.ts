import { and, eq, inArray, type SQL } from "drizzle-orm";
import { deliveries } from "@/db/schema";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

// Ongoing = not yet closed (excludes finished/cancelled). Default list scope.
const ONGOING = ["pending", "prepared", "picked", "delivered"] as const;

const SORT_COLUMNS = {
  scheduledAt: deliveries.scheduledAt,
  createdAt: deliveries.createdAt,
  preparedAt: deliveries.preparedAt,
} as const;

const STATUSES = [
  "pending",
  "prepared",
  "picked",
  "delivered",
  "finished",
  "cancelled",
] as const;

export interface DeliveryListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  filters?: { status?: string };
}

export function buildDeliveryListQuery(input: DeliveryListInput): {
  where?: SQL;
  orderBy: SQL;
  limit: number;
  offset: number;
  sortColumn: keyof typeof SORT_COLUMNS;
} {
  // Default: closest delivery time first (soonest scheduledAt ascending).
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "scheduledAt");
  const defaultOrder: "asc" | "desc" =
    sortColumn === "scheduledAt" ? "asc" : "desc";
  const status = input.filters?.status;

  const conditions = [
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(deliveries.status, status as (typeof STATUSES)[number])
      : // No explicit status → show only ongoing deliveries by default.
        inArray(deliveries.status, [...ONGOING]),
  ].filter(Boolean) as SQL[];

  return {
    where: conditions.length ? and(...conditions) : undefined,
    orderBy: orderClause(SORT_COLUMNS[sortColumn], input.order ?? defaultOrder),
    limit: input.pageSize,
    offset: (input.page - 1) * input.pageSize,
    sortColumn,
  };
}
