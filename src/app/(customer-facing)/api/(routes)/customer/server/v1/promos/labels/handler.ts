import { getActivePromoLabels } from "@/app/(customer-facing)/api/repositories/promos";

export async function HANDLER_GET() {
  return getActivePromoLabels();
}