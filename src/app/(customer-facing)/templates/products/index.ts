import type { ComponentType } from "react";
import type { ProductWithPromo } from "@/app/(customer-facing)/api/repositories/types";
import dynamic from "next/dynamic";

// FE render registry: map a product's template name → its render component
// (mirror of the dashboard's lib/product-templates registry).
export const PRODUCT_TEMPLATES: Record<
  string,
  ComponentType<{
    product: ProductWithPromo;
    content: Record<string, unknown>;
  }>
> = {
  "product-detail": dynamic(() => import("./product-detail")),
};
