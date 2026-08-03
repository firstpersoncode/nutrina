import { z } from "zod";
import { contentTranslationsSchema } from "@/app/(operational-dashboard)/lib/i18n";
import { formConfigSchema } from "@/app/(operational-dashboard)/lib/form-config";

export const pageWriteSchema = z.object({
  title: z.string().min(1, "title required"),
  slug: z
    .string()
    .min(1, "slug required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
      "slug must be kebab-case path segments (a-z, 0-9, -, /)",
    ),
  template: z.string().min(1, "template required"),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  content: z.record(z.string(), z.unknown()).default({}),
  description: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
  isPrivate: z.boolean().default(false),
  translations: contentTranslationsSchema,
  formConfig: formConfigSchema,
});
