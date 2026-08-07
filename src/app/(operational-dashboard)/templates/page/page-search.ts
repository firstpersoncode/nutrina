import type { TemplateStructure } from "../types";

export const NAME = "page-search";

// About page: short hero + a few value cards + one-line story + CTA.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "About",
  fields: [
    { type: "text", key: "tagline", label: "Tagline (one line)" },
  ],
};
