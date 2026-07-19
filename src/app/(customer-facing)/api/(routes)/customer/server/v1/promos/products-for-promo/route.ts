import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const promoId = sp.get("promoId");
    if (!promoId) return cachedOk({ products: [] }, { sMaxage: 300, swr: 600, maxAge: 60 });
    const products = await HANDLER_GET(promoId);
    return cachedOk({ products }, { sMaxage: 300, swr: 600, maxAge: 60 });
  });
}
