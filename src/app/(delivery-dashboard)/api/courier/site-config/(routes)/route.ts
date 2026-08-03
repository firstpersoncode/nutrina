import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getBranding } from "@/app/(delivery-dashboard)/api/courier/site-config/repositories/site-config";

// GET /api/courier/site-config — public branding info
export async function GET() {
  return handle(async () => ok(await getBranding()));
}
