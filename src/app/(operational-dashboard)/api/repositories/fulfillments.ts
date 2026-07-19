import "server-only";
import { and, count, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, fulfillments, orders } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

const SORT_COLUMNS = {
  createdAt: fulfillments.createdAt,
  startedAt: fulfillments.startedAt,
} as const;

const STATUSES = ["active", "completed", "cancelled"] as const;

export interface FulfillmentListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string };
}

export interface FulfillmentListRow {
  id: string;
  code: string | null;
  orderId: string;
  orderCode: string | null;
  status: string;
  createdAt: Date;
  startedAt: Date;
  completedAt: Date | null;
  customerName: string;
}

export async function listFulfillments(
  input: FulfillmentListInput,
): Promise<Paginated<FulfillmentListRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const statusCond =
    status && (STATUSES as readonly string[]).includes(status)
      ? (eq(fulfillments.status, status as (typeof STATUSES)[number]) as SQL)
      : undefined;

  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(fulfillments.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
      )
    : undefined;
  const where = and(...([statusCond, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: fulfillments.id,
      code: fulfillments.code,
      orderId: fulfillments.orderId,
      orderCode: orders.code,
      status: fulfillments.status,
      createdAt: fulfillments.createdAt,
      startedAt: fulfillments.startedAt,
      completedAt: fulfillments.completedAt,
      customerName: customers.name,
    })
    .from(fulfillments)
    .innerJoin(orders, eq(fulfillments.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(fulfillments)
    .innerJoin(orders, eq(fulfillments.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

/** Full fulfillment aggregate for the admin fulfillment detail (by code). */
export async function getFulfillmentDetail(code: string) {
  return db.query.fulfillments.findFirst({
    where: eq(fulfillments.code, code),
    with: {
      order: { with: { customer: true } },
      paymentProofs: true,
    },
  });
}

export type FulfillmentDetail = Awaited<ReturnType<typeof getFulfillmentDetail>>;
