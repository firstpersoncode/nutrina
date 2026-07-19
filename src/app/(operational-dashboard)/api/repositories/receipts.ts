import "server-only";
import { and, count, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, receipts } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

const SORT_COLUMNS = {
  createdAt: receipts.createdAt,
  startedAt: receipts.startedAt,
} as const;

const STATUSES = ["active", "completed", "cancelled"] as const;

export interface ReceiptListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string };
}

export interface ReceiptListRow {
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

export async function listReceipts(
  input: ReceiptListInput,
): Promise<Paginated<ReceiptListRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const statusCond =
    status && (STATUSES as readonly string[]).includes(status)
      ? (eq(receipts.status, status as (typeof STATUSES)[number]) as SQL)
      : undefined;

  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(receipts.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
      )
    : undefined;
  const where = and(...([statusCond, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: receipts.id,
      code: receipts.code,
      orderId: receipts.orderId,
      orderCode: orders.code,
      status: receipts.status,
      createdAt: receipts.createdAt,
      startedAt: receipts.startedAt,
      completedAt: receipts.completedAt,
      customerName: customers.name,
    })
    .from(receipts)
    .innerJoin(orders, eq(receipts.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(receipts)
    .innerJoin(orders, eq(receipts.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

/** Full receipt aggregate for the admin receipt detail (by code). */
export async function getReceiptDetail(code: string) {
  return db.query.receipts.findFirst({
    where: eq(receipts.code, code),
    with: {
      order: { with: { customer: true } },
      refundProofs: true,
    },
  });
}

export type ReceiptDetail = Awaited<ReturnType<typeof getReceiptDetail>>;
