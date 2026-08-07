import type { TemplateStructure } from "../types";

export const NAME = "page-products";

// Products catalog page intro: heading copy + a configurable featured strip.
// The dynamic product list/filters are business logic in the FE route, not
// part of this content.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Products page",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline (one line)" },
    { type: "text", key: "featuredTitle", label: "Featured section title" },
    { type: "entity", key: "featured", label: "Featured products", entity: "products" },
  ],
};
