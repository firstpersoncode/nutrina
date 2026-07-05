import type { TemplateStructure } from "../page-templates/types";

export const NAME = "promo-detail";

// Promo detail content: short pitch + scannable terms. Title, code, pictures
// and the discount live on the promo row itself.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Promo detail",
  fields: [
    { type: "textarea", key: "pitch", label: "Pitch (one short paragraph)" },
    {
      type: "array",
      key: "steps",
      label: "How it works",
      itemLabel: "Step",
      fields: [{ type: "text", key: "text", label: "One-liner" }],
    },
    {
      type: "array",
      key: "terms",
      label: "Terms",
      itemLabel: "Term",
      fields: [{ type: "text", key: "text", label: "One-liner" }],
    },
  ],
};
