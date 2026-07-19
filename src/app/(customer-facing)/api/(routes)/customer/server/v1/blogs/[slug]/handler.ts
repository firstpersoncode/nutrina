import { getPublicBlogBySlug } from "@/app/(customer-facing)/api/repositories/blogs";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(slug: string) {
  return getPublicBlogBySlug(slug);
});
