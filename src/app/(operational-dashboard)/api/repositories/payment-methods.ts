import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";

export type PaymentMethodRow = typeof paymentMethods.$inferSelect;

export async function listPaymentMethods(): Promise<PaymentMethodRow[]> {
  return db
    .select()
    .from(paymentMethods)
    .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.createdAt));
}

export async function createPaymentMethod(input: {
  bankName: string;
  accountName: string;
  accountNumber: string;
  note?: string;
  isActive: boolean;
  sortOrder: number;
}): Promise<PaymentMethodRow> {
  const [row] = await db.insert(paymentMethods).values(input).returning();
  return row;
}

export async function updatePaymentMethod(
  id: string,
  body: Partial<
    Pick<
      PaymentMethodRow,
      "bankName" | "accountName" | "accountNumber" | "note" | "isActive" | "sortOrder"
    >
  >,
): Promise<PaymentMethodRow | undefined> {
  const [row] = await db
    .update(paymentMethods)
    .set(body)
    .where(eq(paymentMethods.id, id))
    .returning();
  return row;
}

export async function deletePaymentMethod(
  id: string,
): Promise<{ id: string } | undefined> {
  const [row] = await db
    .delete(paymentMethods)
    .where(eq(paymentMethods.id, id))
    .returning({ id: paymentMethods.id });
  return row;
}
