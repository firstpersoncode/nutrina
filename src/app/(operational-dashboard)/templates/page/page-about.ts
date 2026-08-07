import type { TemplateStructure } from "../types";

export const NAME = "page-about";

// About page: short hero + a few value cards + one-line story + CTA.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "About",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline (one line)" },
    { type: "textarea", key: "story", label: "Story (short paragraph)" },
    {
      type: "array",
      key: "values",
      label: "Values",
      itemLabel: "Value",
      fields: [
        { type: "text", key: "title", label: "Title" },
        { type: "text", key: "text", label: "One-liner" },
      ],
    },
    { type: "text", key: "ctaLabel", label: "CTA button label" },
  ],
};
