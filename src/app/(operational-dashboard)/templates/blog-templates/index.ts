import type { TemplateStructure } from "../page-templates/types";
import { NAME as BLOG_POST, STRUCTURE as BLOG_POST_T } from "./blog-post";

// Developer registry for BLOG templates: create the file, register it here,
// and add the matching render component in the customer-facing blog registry.
export const BLOG_TEMPLATES: Record<string, TemplateStructure> = {
  [BLOG_POST]: BLOG_POST_T,
};

export const BLOG_TEMPLATE_NAMES: string[] = Object.keys(BLOG_TEMPLATES);

export function getBlogTemplate(name: string): TemplateStructure | null {
  return BLOG_TEMPLATES[name] ?? null;
}
