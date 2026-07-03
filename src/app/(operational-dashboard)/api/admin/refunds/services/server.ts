import "server-only";
import { count, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, refunds } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/lib/query";

const SORT_COLUMNS = {
  createdAt: refunds.createdAt,
  total: refunds.total,
} as const;

const STATUSES = ["requested", "refunded", "finished", "cancelled"] as const;

export interface RefundListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  filters?: { status?: string };
}

export interface RefundListRow {
  id: string;
  code: string | null;
  orderId: string;
  orderCode: string | null;
  status: string;
  method: string | null;
  total: number;
  createdAt: Date;
  customerName: string;
}

export async function listRefunds(
  input: RefundListInput,
): Promise<Paginated<RefundListRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const where =
    status && (STATUSES as readonly string[]).includes(status)
      ? (eq(refunds.status, status as (typeof STATUSES)[number]) as SQL)
      : undefined;

  const rows = await db
    .select({
      id: refunds.id,
      code: refunds.code,
      orderId: refunds.orderId,
      orderCode: orders.code,
      status: refunds.status,
      method: refunds.method,
      total: refunds.total,
      createdAt: refunds.createdAt,
      customerName: customers.name,
    })
    .from(refunds)
    .innerJoin(orders, eq(refunds.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(refunds)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getRefund(id: string) {
  return db.query.refunds.findFirst({
    where: eq(refunds.code, id),
    with: { order: { with: { customer: true } } },
  });
}
