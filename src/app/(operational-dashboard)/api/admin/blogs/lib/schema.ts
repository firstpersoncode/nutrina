import { z } from "zod";

export const blogWriteSchema = z.object({
  title: z.string().min(1, "title required"),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  pictures: z.array(z.string()).default([]),
  labels: z.array(z.string()).default([]),
  description: z.string().optional(),
  content: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaTags: z.array(z.string()).default([]),
});
