import type { TemplateStructure } from "../page-templates/types";
import { NAME as PRODUCT_DETAIL, STRUCTURE as PRODUCT_DETAIL_T } from "./product-detail";

// Developer registry for PRODUCT templates: create the file, register it here,
// and add the matching render component in the customer-facing registry.
export const PRODUCT_TEMPLATES: Record<string, TemplateStructure> = {
  [PRODUCT_DETAIL]: PRODUCT_DETAIL_T,
};

export const PRODUCT_TEMPLATE_NAMES: string[] = Object.keys(PRODUCT_TEMPLATES);

export function getProductTemplate(name: string): TemplateStructure | null {
  return PRODUCT_TEMPLATES[name] ?? null;
}
