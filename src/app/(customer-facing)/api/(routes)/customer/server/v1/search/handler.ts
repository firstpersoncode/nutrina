import { searchPublic } from "@/app/(customer-facing)/api/repositories/search";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(q: string) {
  return searchPublic(q);
});