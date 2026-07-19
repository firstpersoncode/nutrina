import { productsForPromo } from "@/app/(customer-facing)/api/repositories/promos";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(promoId: string) {
  return productsForPromo(promoId);
});
