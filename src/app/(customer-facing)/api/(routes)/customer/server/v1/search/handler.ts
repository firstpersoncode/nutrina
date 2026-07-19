import { searchPublic } from "@/app/(customer-facing)/api/repositories/search";

export async function HANDLER_GET(q: string) {
  return searchPublic(q);
}