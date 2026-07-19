import { getSiteConfig } from "@/app/(customer-facing)/api/repositories/site-config";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET() {
  return getSiteConfig();
});