import { z } from "zod";

export const promoWriteSchema = z.object({
  code: z.string().min(1, "code required"),
  title: z.string().min(1, "title required"),
  status: z.enum(["draft", "active", "expired", "archived"]).default("draft"),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
  description: z.string().optional(),
  content: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
  discountPercent: z.number().int().min(0).max(100).optional(),
  discountAmount: z.number().int().nonnegative().optional(),
});
