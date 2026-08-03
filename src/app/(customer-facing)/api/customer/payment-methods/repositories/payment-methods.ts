import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { configs, CONFIG_KEYS, type PaymentMethodItem } from "@/db/schema";

export type PaymentMethodRow = PaymentMethodItem;

export const listActivePaymentMethods = cache(
  cacheKeys.paymentMethod.active,
  cacheTtl.paymentMethod,
  async (): Promise<PaymentMethodRow[]> => {
    const [row] = await db
      .select()
      .from(configs)
      .where(eq(configs.key, CONFIG_KEYS.paymentMethods))
      .limit(1);
    const list = (row?.value as PaymentMethodItem[] | undefined) ?? [];
    return list
      .filter((m) => m.isActive)
      .sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
      });
  },
  [cacheTags.paymentMethods],
);
