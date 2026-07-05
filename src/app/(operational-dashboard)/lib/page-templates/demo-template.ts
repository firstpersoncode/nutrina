import type { TemplateStructure } from "./types";

export const NAME = "demo-template";

// The shape a filled `demo-template` page stores in pages.content.
export type TemplateStructure_Demo = {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  sections: { heading: string; body: string; image: string }[];
};

// Drives the admin form builder.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Demo landing",
  fields: [
    { type: "text", key: "heroTitle", label: "Hero title" },
    { type: "textarea", key: "heroSubtitle", label: "Hero subtitle" },
    { type: "image", key: "heroImage", label: "Hero image" },
    {
      type: "array",
      key: "sections",
      label: "Sections",
      itemLabel: "Section",
      fields: [
        { type: "text", key: "heading", label: "Heading" },
        { type: "textarea", key: "body", label: "Body" },
        { type: "image", key: "image", label: "Image" },
      ],
    },
  ],
};
