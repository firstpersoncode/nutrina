import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q") ?? "";
    const results = await HANDLER_GET(q);
    return cachedOk(results, { sMaxage: 30, swr: 60, maxAge: 0 });
  });
}
