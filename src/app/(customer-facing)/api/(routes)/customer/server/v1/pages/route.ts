import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(_req: Request) {
  return handle(async () => {
    const pages = await HANDLER_GET();
    return cachedOk({ pages }, { sMaxage: 600, swr: 1800, maxAge: 60 });
  });
}
