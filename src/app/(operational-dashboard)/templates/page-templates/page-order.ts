import type { TemplateStructure } from "./types";

export const NAME = "page-order";

export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Order page",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline" },
    { type: "text", key: "ctaLabel", label: "CTA Label" },
  ],
};
