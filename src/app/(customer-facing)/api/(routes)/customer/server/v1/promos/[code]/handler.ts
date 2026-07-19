import { getPublicPromo } from "@/app/(customer-facing)/api/repositories/promos";

export async function HANDLER_GET(code: string) {
  return getPublicPromo(code);
}