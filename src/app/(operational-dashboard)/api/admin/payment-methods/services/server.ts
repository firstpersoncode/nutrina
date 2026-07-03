import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";

export type PaymentMethodRow = typeof paymentMethods.$inferSelect;

export async function listPaymentMethods(): Promise<PaymentMethodRow[]> {
  return db
    .select()
    .from(paymentMethods)
    .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.createdAt));
}
