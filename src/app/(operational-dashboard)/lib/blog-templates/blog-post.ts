import type { TemplateStructure } from "../page-templates/types";

export const NAME = "blog-post";

// Standard article: short intro + a few scannable sections. Title, cover image
// (pictures) and description live on the blog row itself, not in the content.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Blog post",
  fields: [
    { type: "textarea", key: "intro", label: "Intro (short lede)" },
    {
      type: "array",
      key: "sections",
      label: "Sections",
      itemLabel: "Section",
      fields: [
        { type: "text", key: "heading", label: "Heading" },
        { type: "textarea", key: "body", label: "Body (keep it short)" },
        { type: "image", key: "image", label: "Image (optional)" },
      ],
    },
    { type: "text", key: "takeaway", label: "Key takeaway (one line, optional)" },
  ],
};
