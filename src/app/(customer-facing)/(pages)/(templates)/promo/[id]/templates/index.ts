import type { ComponentType } from "react";
import type { PublicPromo } from "@/app/(customer-facing)/lib/catalog";
import { PromoDetailTemplate } from "./promo-detail";

// FE render registry: map a promo's template name → its render component
// (mirror of the dashboard's lib/promo-templates registry).
export const PROMO_TEMPLATES: Record<
  string,
  ComponentType<{
    promo: PublicPromo;
    content: Record<string, unknown>;
  }>
> = {
  "promo-detail": PromoDetailTemplate,
};
