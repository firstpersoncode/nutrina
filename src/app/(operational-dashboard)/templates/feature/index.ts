import type { TemplateStructure } from "../types";
import { NAME as FEATURE_ORDER, STRUCTURE as FEATURE_ORDER_T } from "./feature-order";
import { NAME as FEATURE_CUSTOMER, STRUCTURE as FEATURE_CUSTOMER_T } from "./feature-customer";
import { NAME as FEATURE_INVOICE, STRUCTURE as FEATURE_INVOICE_T } from "./feature-invoice";

// Developer registry: to add a template, create its file and register it here.
export const FEATURE_TEMPLATES: Record<string, TemplateStructure> = {
  [FEATURE_ORDER]: FEATURE_ORDER_T,
  [FEATURE_CUSTOMER]: FEATURE_CUSTOMER_T,
  [FEATURE_INVOICE]: FEATURE_INVOICE_T,
};

export const TEMPLATE_NAMES: string[] = Object.keys(FEATURE_TEMPLATES);

export function getTemplate(name: string): TemplateStructure | null {
  return FEATURE_TEMPLATES[name] ?? null;
}

export type { EntityKind, FieldSpec, TemplateStructure } from "../types";
