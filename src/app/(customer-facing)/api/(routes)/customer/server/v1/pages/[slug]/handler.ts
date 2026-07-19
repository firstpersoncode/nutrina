import { getPublicPageBySlug } from "@/app/(customer-facing)/api/repositories/pages";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(slug: string) {
  return getPublicPageBySlug(slug);
});
