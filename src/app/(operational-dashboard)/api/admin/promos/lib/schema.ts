import { z } from "zod";
import { contentTranslationsSchema } from "@/app/(operational-dashboard)/lib/i18n";
import { formConfigSchema } from "@/app/(operational-dashboard)/lib/form-config";

export const promoWriteSchema = z.object({
  code: z.string().min(1, "code required"),
  title: z.string().min(1, "title required"),
  template: z.string().min(1, "template required").default("promo-detail"),
  status: z.enum(["draft", "active", "expired", "archived"]).default("draft"),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
  description: z.string().optional(),
  content: z.record(z.string(), z.unknown()).default({}),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
  discountPercent: z.number().int().min(0).max(100).optional(),
  discountAmount: z.number().int().nonnegative().optional(),
  translations: contentTranslationsSchema,
  formConfig: formConfigSchema,
});
