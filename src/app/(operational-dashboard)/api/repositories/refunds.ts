import "server-only";
import { and, count, eq, ilike, ne, notInArray, or, type SQL } from "drizzle-orm";
import { db, withTransaction } from "@/db";
import { customerRefundRequests, customers, orders, receipts, refundProofs, refunds } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { orderClause, pickSort } from "@/app/(operational-dashboard)/api/repositories/query";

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
  q?: string;
  filters?: { status?: string };
}

export interface RefundListRow {
  id: string;
  code: string | null;
  orderId: string;
  orderCode: string | null;
  status: string;
  total: number;
  createdAt: Date;
  customerName: string;
}

export async function listRefunds(
  input: RefundListInput,
): Promise<Paginated<RefundListRow>> {
  const sortColumn = pickSort(SORT_COLUMNS, input.sort, "createdAt");
  const status = input.filters?.status;
  const statusCond =
    status && (STATUSES as readonly string[]).includes(status)
      ? (eq(refunds.status, status as (typeof STATUSES)[number]) as SQL)
      : undefined;

  // Search across refund code + order code + customer name.
  const term = input.q?.trim();
  const search = term
    ? or(
        ilike(refunds.code, `%${term}%`),
        ilike(orders.code, `%${term}%`),
        ilike(customers.name, `%${term}%`),
      )
    : undefined;
  const where = and(...([statusCond, search].filter(Boolean) as SQL[]));

  const rows = await db
    .select({
      id: refunds.id,
      code: refunds.code,
      orderId: refunds.orderId,
      orderCode: orders.code,
      status: refunds.status,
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
    .innerJoin(orders, eq(refunds.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function getRefund(id: string) {
  // Refund proof is sourced via the order's receipt (refund_proofs), never
  // stored on the refund itself.
  return db.query.refunds.findFirst({
    where: eq(refunds.code, id),
    with: {
      order: {
        with: {
          customer: true,
          receipts: { with: { refundProofs: true } },
        },
      },
    },
  });
}

export async function cancelRefund(code: string, cancelledBy: string) {
  const [row] = await db
    .update(refunds)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy })
    .where(
      and(
        eq(refunds.code, code),
        notInArray(refunds.status, ["cancelled", "finished"]),
      ),
    )
    .returning();
  if (!row) return null;

  await db
    .update(customerRefundRequests)
    .set({ status: "rejected" })
    .where(
      and(
        eq(customerRefundRequests.orderId, row.orderId),
        ne(customerRefundRequests.status, "rejected"),
      ),
    );

  return row;
}

export async function finishRefund(code: string, finishedBy: string) {
  const [row] = await db
    .update(refunds)
    .set({ status: "finished", finishedAt: new Date(), finishedBy })
    .where(and(eq(refunds.code, code), eq(refunds.status, "refunded")))
    .returning();
  return row ?? null;
}

export async function markRefundRefunded(
  code: string,
  receiptCodeValue: string,
  proof: { objectKey: string; fileName?: string; contentType?: string },
  uploadedBy: string,
) {
  return withTransaction(async (tx) => {
    const now = new Date();
    const [refunded] = await tx
      .update(refunds)
      .set({ status: "refunded", refundAt: now, refundBy: uploadedBy })
      .where(and(eq(refunds.code, code), eq(refunds.status, "requested")))
      .returning();
    if (!refunded) return null;

    let [rc] = await tx
      .select({ id: receipts.id })
      .from(receipts)
      .where(eq(receipts.orderId, refunded.orderId))
      .limit(1);
    if (!rc) {
      [rc] = await tx
        .insert(receipts)
        .values({
          code: receiptCodeValue,
          orderId: refunded.orderId,
          status: "active",
        })
        .returning({ id: receipts.id });
    }

    await tx.insert(refundProofs).values({
      receiptId: rc.id,
      refundId: refunded.id,
      objectKey: proof.objectKey,
      fileName: proof.fileName,
      contentType: proof.contentType,
      uploadedBy,
    });

    return refunded;
  });
}
