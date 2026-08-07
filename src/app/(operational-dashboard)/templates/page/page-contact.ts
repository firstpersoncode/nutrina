import type { TemplateStructure } from "../types";

export const NAME = "page-contact";

// Contact page: one screen, no scrolling walls of text.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Contact",
  fields: [
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "tagline", label: "Tagline (one line)" },
    { type: "text", key: "waLink", label: "WhatsApp link (https://wa.me/…)" },
    { type: "text", key: "waLabel", label: "WhatsApp button label" },
    { type: "text", key: "email", label: "Email (optional)" },
    { type: "text", key: "address", label: "Address (optional)" },
    { type: "text", key: "hours", label: "Opening hours (optional, one line)" },
  ],
};
