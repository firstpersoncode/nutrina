import { getSiteConfig } from "@/app/(customer-facing)/api/repositories/site-config";

export async function HANDLER_GET() {
  return getSiteConfig();
}