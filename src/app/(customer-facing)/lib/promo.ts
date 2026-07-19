import type { ProductWithPromo, PublicPromo } from "@/app/(customer-facing)/api/repositories/types";

/** Active promo directly applied to a product (null if none or inactive). */
export function activePromoOf(product: ProductWithPromo): PublicPromo | null {
  return product.promo && product.promo.status === "active" ? product.promo : null;
}
