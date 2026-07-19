import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const ids = sp.get("ids")?.split(",").filter(Boolean) ?? [];
    const products = await HANDLER_GET(ids);
    return cachedOk({ products }, { sMaxage: 300, swr: 600, maxAge: 60 });
  });
}
