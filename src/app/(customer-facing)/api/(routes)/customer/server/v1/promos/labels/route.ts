import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET() {
  return handle(async () => {
    const labels = await HANDLER_GET();
    return cachedOk({ labels }, { sMaxage: 600, swr: 1800, maxAge: 60 });
  });
}
