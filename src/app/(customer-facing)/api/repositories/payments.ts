import "server-only";
import { and, desc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { customers, payments } from "@/db/schema";

export type PaymentRow = typeof payments.$inferSelect;
export type CustomerRow = typeof customers.$inferSelect;

export async function findPendingPayment(orderId: string) {
  const [row] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.orderId, orderId), eq(payments.status, "pending")))
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return row ?? null;
}

export async function findFinishedPayment(orderId: string) {
  const [row] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.orderId, orderId), isNotNull(payments.finishedAt)))
    .orderBy(desc(payments.createdAt))
    .limit(1);
  return row ?? null;
}

export async function setPaymentMethod(paymentId: string, method: string) {
  await db.update(payments).set({ method }).where(eq(payments.id, paymentId));
}

export async function setPaymentGatewayRef(
  paymentId: string,
  gatewayOrderId: string,
) {
  await db
    .update(payments)
    .set({ method: "midtrans", gatewayRef: gatewayOrderId })
    .where(eq(payments.id, paymentId));
}

export async function updatePaymentFromWebhook(
  gatewayRef: string,
  data: { status: "pending" | "paid" | "expired"; gatewayPayload: unknown; paidAt?: Date },
) {
  await db
    .update(payments)
    .set(data as Partial<typeof payments.$inferInsert>)
    .where(
      and(eq(payments.gatewayRef, gatewayRef), ne(payments.status, "finished")),
    );
}
