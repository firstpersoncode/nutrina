import { getAllPublicPages } from "@/app/(customer-facing)/api/repositories/pages";

export async function HANDLER_GET() {
  return getAllPublicPages();
}
