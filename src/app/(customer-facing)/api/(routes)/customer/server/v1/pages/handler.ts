import { getAllPublicPages } from "@/app/(customer-facing)/api/repositories/pages";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET() {
  return getAllPublicPages();
});
