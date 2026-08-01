import "server-only";
import { and, count, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { customerRefundRequests, orders } from "@/db/schema";
import { paginated, type Paginated } from "@/app/(operational-dashboard)/lib/http";
import { issueCode } from "@/app/(operational-dashboard)/api/admin/otps/repositories/otps";

export interface RefundRequestRow {
  id: string;
  phone: string;
  orderId: string;
  orderCode: string | null;
  label: string | null;
  reason: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankAccountName: string | null;
  status: string;
  createdAt: Date;
  approvedAt: Date | null;
}

const STATUSES = ["pending", "approved", "rejected"] as const;

export interface RefundRequestListInput {
  page: number;
  pageSize: number;
  filters?: { status?: string };
}

export async function listRefundRequests(
  input: RefundRequestListInput,
): Promise<Paginated<RefundRequestRow>> {
  const status = input.filters?.status;
  // Default view: pending requests awaiting action.
  const where = (
    status && (STATUSES as readonly string[]).includes(status)
      ? eq(customerRefundRequests.status, status as (typeof STATUSES)[number])
      : eq(customerRefundRequests.status, "pending")
  ) as SQL;

  const rows = await db
    .select({
      id: customerRefundRequests.id,
      phone: customerRefundRequests.phone,
      orderId: customerRefundRequests.orderId,
      orderCode: orders.code,
      label: customerRefundRequests.label,
      reason: customerRefundRequests.reason,
      bankName: customerRefundRequests.bankName,
      bankAccount: customerRefundRequests.bankAccount,
      bankAccountName: customerRefundRequests.bankAccountName,
      status: customerRefundRequests.status,
      createdAt: customerRefundRequests.createdAt,
      approvedAt: customerRefundRequests.approvedAt,
    })
    .from(customerRefundRequests)
    .leftJoin(orders, eq(customerRefundRequests.orderId, orders.id))
    .where(where)
    .orderBy(desc(customerRefundRequests.createdAt))
    .limit(input.pageSize)
    .offset((input.page - 1) * input.pageSize);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(customerRefundRequests)
    .where(where);

  return paginated(rows, total, input.page, input.pageSize);
}

export async function approveCustomerRefundRequest(params: {
  requestId: string;
  adminId: string;
  now?: number;
}): Promise<{ phone: string; code: string } | null> {
  const now = params.now ?? Date.now();
  const [req] = await db
    .select()
    .from(customerRefundRequests)
    .where(
      and(
        eq(customerRefundRequests.id, params.requestId),
        eq(customerRefundRequests.status, "pending"),
      ),
    )
    .limit(1);
  if (!req) return null;

  const code = await issueCode({
    phone: req.phone,
    purpose: "refund_request",
    refId: req.orderId,
    now,
  });
  await db
    .update(customerRefundRequests)
    .set({ status: "approved", approvedAt: new Date(now), approvedBy: params.adminId })
    .where(eq(customerRefundRequests.id, req.id));

  return { phone: req.phone, code };
}

export async function rejectCustomerRefundRequest(requestId: string): Promise<boolean> {
  const [row] = await db
    .update(customerRefundRequests)
    .set({ status: "rejected" })
    .where(
      and(
        eq(customerRefundRequests.id, requestId),
        eq(customerRefundRequests.status, "pending"),
      ),
    )
    .returning({ id: customerRefundRequests.id });
  return !!row;
}
