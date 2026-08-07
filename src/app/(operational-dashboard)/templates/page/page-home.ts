import type { TemplateStructure } from "../types";

export const NAME = "page-home";

// Landing page: hero copy + mission + two configurable featured sections.
// Business logic (cards, links, pricing) is rendered by the FE template; this
// content only carries texts and the featured entity codes.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Home / landing",
  fields: [
    {
      type: "group",
      key: "hero",
      label: "Hero",
      fields: [
        { type: "text", key: "title", label: "Title" },
        { type: "text", key: "subtitle", label: "Subtitle" },
        { type: "image", key: "image", label: "Background image" },
        { type: "text", key: "primaryCta", label: "Primary button label" },
        { type: "text", key: "secondaryCta", label: "Secondary button label" },
      ],
    },
    {
      type: "group",
      key: "mission",
      label: "Mission",
      fields: [
        { type: "text", key: "title", label: "Title" },
        { type: "textarea", key: "text", label: "Text (keep it short)" },
      ],
    },
    { type: "text", key: "promosTitle", label: "Promos section title" },
    { type: "entity", key: "featuredPromos", label: "Featured promos", entity: "promos" },
    { type: "text", key: "productsTitle", label: "Products section title" },
    { type: "entity", key: "featuredProducts", label: "Featured products", entity: "products" },
  ],
};
