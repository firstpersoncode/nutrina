import type { ComponentType } from "react";
import type { ProductWithPromo } from "@/app/(customer-facing)/lib/catalog";
import { ProductDetailTemplate } from "./product-detail";

// FE render registry: map a product's template name → its render component
// (mirror of the dashboard's lib/product-templates registry).
export const PRODUCT_TEMPLATES: Record<
  string,
  ComponentType<{
    product: ProductWithPromo;
    content: Record<string, unknown>;
  }>
> = {
  "product-detail": ProductDetailTemplate,
};
