import "server-only";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import { customerRefundRequests, refunds } from "@/db/schema";

export type RefundRow = typeof refunds.$inferSelect;
export type CustomerRefundRequestRow = typeof customerRefundRequests.$inferSelect;

export async function hasBlockingRefund(orderId: string) {
  const rows = await db
    .select({ id: refunds.id })
    .from(refunds)
    .where(
      and(
        eq(refunds.orderId, orderId),
        inArray(refunds.status, ["requested", "refunded", "finished"]),
      ),
    );
  return rows.length > 0;
}

export async function hasOpenRefundRequest(orderId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: customerRefundRequests.id })
    .from(customerRefundRequests)
    .where(
      and(
        eq(customerRefundRequests.orderId, orderId),
        ne(customerRefundRequests.status, "rejected"),
      ),
    )
    .limit(1);
  return !!row;
}

export async function createCustomerRefundRequest(params: {
  phone: string;
  orderId: string;
  customerId?: string;
  label?: string;
  reason?: string;
  bankName?: string;
  bankAccount?: string;
  bankAccountName?: string;
}): Promise<{ id: string }> {
  const [row] = await db
    .insert(customerRefundRequests)
    .values({
      phone: params.phone,
      orderId: params.orderId,
      customerId: params.customerId,
      label: params.label,
      reason: params.reason,
      bankName: params.bankName,
      bankAccount: params.bankAccount,
      bankAccountName: params.bankAccountName,
      status: "pending",
    })
    .returning({ id: customerRefundRequests.id });
  return { id: row.id };
}

export async function findLatestRefundRequest(orderId: string) {
  const [row] = await db
    .select({
      reason: customerRefundRequests.reason,
      bankName: customerRefundRequests.bankName,
      bankAccount: customerRefundRequests.bankAccount,
      bankAccountName: customerRefundRequests.bankAccountName,
    })
    .from(customerRefundRequests)
    .where(eq(customerRefundRequests.orderId, orderId))
    .orderBy(desc(customerRefundRequests.createdAt))
    .limit(1);
  return row ?? null;
}

export async function createRefund(input: {
  code: string;
  orderId: string;
  createdBy: string;
  total: number;
  reason: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankAccountName: string | null;
  expiredAt: Date;
}) {
  const [row] = await db.insert(refunds).values(input).returning();
  return row;
}