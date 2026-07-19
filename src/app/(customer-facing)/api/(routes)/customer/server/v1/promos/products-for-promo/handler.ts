import { productsForPromo } from "@/app/(customer-facing)/api/repositories/promos";

export async function HANDLER_GET(promoId: string) {
  return productsForPromo(promoId);
}
