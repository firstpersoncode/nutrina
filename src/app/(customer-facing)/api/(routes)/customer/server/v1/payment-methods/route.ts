import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET() {
  return handle(async () => {
    const methods = await HANDLER_GET();
    return cachedOk({ methods }, { sMaxage: 600, swr: 1800, maxAge: 60 });
  });
}
