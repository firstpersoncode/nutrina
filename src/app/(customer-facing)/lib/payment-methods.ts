import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";

export type PaymentMethodRow = typeof paymentMethods.$inferSelect;

// Active bank accounts shown to customers on the invoice (shared table read).
// Cached in Redis via withCache; invalidated when payment_methods writes are detected.
export const listActivePaymentMethods = withCache(
  "customer:payment-methods",
  async (): Promise<PaymentMethodRow[]> => {
    return db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.isActive, true))
      .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.createdAt));
  },
);
