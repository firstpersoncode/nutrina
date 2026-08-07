import { z } from "zod";
import { contentTranslationsSchema } from "@/app/(operational-dashboard)/lib/i18n";
import { formConfigSchema } from "@/app/(operational-dashboard)/lib/form-config";

export const blogWriteSchema = z.object({
  title: z.string().min(1, "title required"),
  slug: z
    .string()
    .min(1, "slug required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/,
      "slug must be kebab-case path segments (a-z, 0-9, -, /)",
    ),
  template: z.string().min(1, "template required").default("blog-post"),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
  description: z.string().optional(),
  content: z.record(z.string(), z.unknown()).default({}),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
  translations: contentTranslationsSchema,
  formConfig: formConfigSchema,
});
