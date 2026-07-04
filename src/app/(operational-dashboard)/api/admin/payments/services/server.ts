import "server-only";
import { and, count, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, payments } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/lib/query";

const SORT_COLUMNS = {
  createdAt: payments.createdAt,
  total: payments.total,
  paidAt: payments.paidAt,
} as const;

const STATUSES = ["pending", "paid", "finished", "expired", "cancelled"] as const;

export interface PaymentListInput {
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  q?: string;
  filters?: { status?: string };
}

export interface PaymentListRow {
  id: string;
  code: string | null;
  orderId: string;
  orderCode: string | null;
  status: string;
  method: string | null;
  total: number;
  createdAt: Date;
  paidAt: Date | null;
  finishedAt: Date | null;
  customerName: string;
}

export async function listPayments(
  input: PaymentListInput,
): Promise<Paginated<PaymentListRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const statusCond =
    status && (STATUSES as readonly string[]).includes(status)
      ? (eq(payments.status, status as (typeof STATUSES)[number]) as SQL)
      : undefined;

  // Search across invoice code + order code + customer name.
  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(payments.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
      )
    : undefined;
  const where = and(...([statusCond, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: payments.id,
      code: payments.code,
      orderId: payments.orderId,
      orderCode: orders.code,
      status: payments.status,
      method: payments.method,
      total: payments.total,
      createdAt: payments.createdAt,
      paidAt: payments.paidAt,
      finishedAt: payments.finishedAt,
      customerName: customers.name,
    })
    .from(payments)
    .innerJoin(orders, eq(payments.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where)
    .orderBy(orderClause(SORT_COLUMNS[sortColumn], input.order))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(payments)
    .innerJoin(orders, eq(payments.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getPayment(id: string) {
  // Payment proof is sourced via the order's fulfillment (payment_proofs), never
  // stored on the payment itself.
  return db.query.payments.findFirst({
    where: eq(payments.code, id),
    with: {
      order: {
        with: {
          customer: true,
          fulfillments: { with: { paymentProofs: true } },
        },
      },
    },
  });
}
