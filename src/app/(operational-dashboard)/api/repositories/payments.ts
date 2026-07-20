import "server-only";
import { and, count, eq, ilike, notInArray, or, type SQL } from "drizzle-orm";
import { db, withTransaction } from "@/db";
import { customers, fulfillments, orders, paymentProofs, payments } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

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

export async function cancelPayment(code: string, cancelledBy: string) {
  const [row] = await db
    .update(payments)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy })
    .where(
      and(
        eq(payments.code, code),
        notInArray(payments.status, ["cancelled", "finished"]),
      ),
    )
    .returning();
  return row ?? null;
}

export async function finishPayment(code: string, finishedBy: string) {
  const [row] = await db
    .update(payments)
    .set({ status: "finished", finishedAt: new Date(), finishedBy })
    .where(and(eq(payments.code, code), eq(payments.status, "paid")))
    .returning();
  return row ?? null;
}

export async function markPaymentPaid(
  code: string,
  fulfillmentCodeValue: string,
  proof: { objectKey: string; fileName?: string; contentType?: string },
  uploadedBy: string,
) {
  return withTransaction(async (tx) => {
    const [paid] = await tx
      .update(payments)
      .set({ status: "paid", paidAt: new Date() })
      .where(and(eq(payments.code, code), eq(payments.status, "pending")))
      .returning();
    if (!paid) return null;

    let [ff] = await tx
      .select({ id: fulfillments.id })
      .from(fulfillments)
      .where(eq(fulfillments.orderId, paid.orderId))
      .limit(1);
    if (!ff) {
      [ff] = await tx
        .insert(fulfillments)
        .values({
          code: fulfillmentCodeValue,
          orderId: paid.orderId,
          status: "active",
        })
        .returning({ id: fulfillments.id });
      await tx
        .update(orders)
        .set({ status: "active" })
        .where(and(eq(orders.id, paid.orderId), eq(orders.status, "pending")));
    }

    await tx.insert(paymentProofs).values({
      fulfillmentId: ff.id,
      paymentId: paid.id,
      objectKey: proof.objectKey,
      fileName: proof.fileName,
      contentType: proof.contentType,
      uploadedBy,
    });

    return paid;
  });
}
