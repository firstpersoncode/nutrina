import type { TemplateStructure } from "../page-templates/types";

export const NAME = "product-detail";

// Product detail content: short, scannable information. Title, price, pictures,
// labels and the promo relation live on the product row itself.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: "Product detail",
  fields: [
    {
      type: "array",
      key: "highlights",
      label: "Highlights",
      itemLabel: "Highlight",
      fields: [{ type: "text", key: "text", label: "One-liner" }],
    },
    { type: "textarea", key: "ingredients", label: "Ingredients (short list)" },
    {
      type: "array",
      key: "nutrition",
      label: "Nutrition facts",
      itemLabel: "Fact",
      fields: [
        { type: "text", key: "label", label: "Label (e.g. Calories)" },
        { type: "text", key: "value", label: "Value (e.g. 420 kcal)" },
      ],
    },
    { type: "text", key: "note", label: "Serving note (one line, optional)" },
    { type: "text", key: "productsPath", label: "Products path", default: '/products' },
    { type: "text", key: "orderPath", label: "Order path", default: '/f/order' },
    { type: "text", key: "promoPath", label: "Promo path", default: '/promo' },
  ],
};
