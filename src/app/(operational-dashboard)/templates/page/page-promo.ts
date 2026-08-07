import type { TemplateStructure } from "../types";

export const NAME = "page-promo";

// Promo catalog page intro: heading copy + a configurable featured strip.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Promo page",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline (one line)" },
    { type: "text", key: "featuredTitle", label: "Featured section title" },
    { type: "entity", key: "featured", label: "Featured promos", entity: "promos" },
  ],
};
