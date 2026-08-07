import type { TemplateStructure } from "../types";
import { NAME as PAGE_HOME, STRUCTURE as PAGE_HOME_T } from "./page-home";
import { NAME as PAGE_ABOUT, STRUCTURE as PAGE_ABOUT_T } from "./page-about";
import { NAME as PAGE_CONTACT, STRUCTURE as PAGE_CONTACT_T } from "./page-contact";
import { NAME as PAGE_PRODUCTS, STRUCTURE as PAGE_PRODUCTS_T } from "./page-products";
import { NAME as PAGE_PROMO, STRUCTURE as PAGE_PROMO_T } from "./page-promo";
import { NAME as PAGE_BLOG, STRUCTURE as PAGE_BLOG_T } from "./page-blog";
import { NAME as PAGE_SEARCH, STRUCTURE as PAGE_SEARCH_T } from "./page-search";

// Developer registry: to add a template, create its file and register it here.
export const PAGE_TEMPLATES: Record<string, TemplateStructure> = {
  [PAGE_HOME]: PAGE_HOME_T,
  [PAGE_ABOUT]: PAGE_ABOUT_T,
  [PAGE_CONTACT]: PAGE_CONTACT_T,
  [PAGE_PRODUCTS]: PAGE_PRODUCTS_T,
  [PAGE_PROMO]: PAGE_PROMO_T,
  [PAGE_BLOG]: PAGE_BLOG_T,
  [PAGE_SEARCH]: PAGE_SEARCH_T,
};

export const TEMPLATE_NAMES: string[] = Object.keys(PAGE_TEMPLATES);

export function getTemplate(name: string): TemplateStructure | null {
  return PAGE_TEMPLATES[name] ?? null;
}

export type { EntityKind, FieldSpec, TemplateStructure } from "../types";
