import type { TemplateStructure } from "../page-templates/types";
import { NAME as PROMO_DETAIL, STRUCTURE as PROMO_DETAIL_T } from "./promo-detail";

// Developer registry for PROMO templates: create the file, register it here,
// and add the matching render component in the customer-facing registry.
export const PROMO_TEMPLATES: Record<string, TemplateStructure> = {
  [PROMO_DETAIL]: PROMO_DETAIL_T,
};

export const PROMO_TEMPLATE_NAMES: string[] = Object.keys(PROMO_TEMPLATES);

export function getPromoTemplate(name: string): TemplateStructure | null {
  return PROMO_TEMPLATES[name] ?? null;
}
