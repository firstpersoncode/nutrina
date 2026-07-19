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
