import { z } from "zod";
import { contentTranslationsSchema } from "@/app/(operational-dashboard)/lib/i18n";
import { formConfigSchema } from "@/app/(operational-dashboard)/lib/form-config";

export const productWriteSchema = z.object({
  title: z.string().min(1, "title required"),
  sku: z.string().optional(),
  template: z.string().min(1, "template required").default("product-detail"),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
  description: z.string().optional(),
  content: z.record(z.string(), z.unknown()).default({}),
  metaPicture: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTitle: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
  relatedProducts: z.array(z.string()).default([]),
  price: z.number().int().nonnegative().default(0),
  // Directly-applied promo (admin-set). null clears it.
  promoId: z.string().uuid().nullable().optional(),
  translations: contentTranslationsSchema,
  formConfig: formConfigSchema,
});
