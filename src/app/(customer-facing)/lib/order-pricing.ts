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

export interface PromoLike {
  discountPercent?: number | null;
  discountAmount?: number | null;
}

export function applyDiscount(subtotal: number, promo?: PromoLike | null): number {
  if (!promo) return subtotal;
  let total = subtotal;
  if (promo.discountPercent) total = Math.round(total * (1 - promo.discountPercent / 100));
  if (promo.discountAmount) total = total - promo.discountAmount;
  return Math.max(0, total);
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
