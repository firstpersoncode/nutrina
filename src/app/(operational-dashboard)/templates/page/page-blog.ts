import type { TemplateStructure } from "../types";

export const NAME = "page-blog";

// Blog catalog page intro: heading copy + a configurable featured strip.
// The dynamic blog list below it is business logic in the FE template.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Blog page",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline (one line)" },
    { type: "text", key: "featuredTitle", label: "Featured section title" },
    { type: "entity", key: "featured", label: "Featured blogs", entity: "blogs" },
  ],
};
