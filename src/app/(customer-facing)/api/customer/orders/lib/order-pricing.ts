import { applyDiscount, type PromoLike } from "@/app/(customer-facing)/lib/order-pricing";

export type DurationKind = "week" | "2weeks" | "month" | "months" | "year";

export function durationToDays(kind: DurationKind, n = 1): number {
  switch (kind) {
    case "week": return 7;
    case "2weeks": return 14;
    case "month": return 30;
    case "months": return Math.max(1, n) * 30;
    case "year": return 365;
  }
}

export function computeOrderTotal(
  itemPrices: number[],
  fees: number,
  promo?: PromoLike | null,
): { subtotal: number; total: number } {
  const subtotal = itemPrices.reduce((a, b) => a + b, 0);
  const total = applyDiscount(subtotal, promo) + fees;
  return { subtotal, total };
}
