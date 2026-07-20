import { handle, ok } from "@/app/(delivery-dashboard)/lib/http";
import { getBranding } from "@/app/(delivery-dashboard)/api/repositories/site-config";

export async function GET() {
  return handle(async () => ok(await getBranding()));
}
