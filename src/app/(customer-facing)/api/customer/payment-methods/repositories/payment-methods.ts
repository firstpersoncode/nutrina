import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods } from "@/db/schema";

export type PaymentMethodRow = typeof paymentMethods.$inferSelect;

export const listActivePaymentMethods = cache(
  cacheKeys.paymentMethod.active,
  cacheTtl.paymentMethod,
  async (): Promise<PaymentMethodRow[]> => {
    return db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.isActive, true))
      .orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.createdAt));
  },
  [cacheTags.paymentMethods],
);
