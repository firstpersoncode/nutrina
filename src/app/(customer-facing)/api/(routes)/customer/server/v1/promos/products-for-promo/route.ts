import { ok, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const promoId = sp.get("promoId");
    if (!promoId) return ok({ products: [] });
    const products = await HANDLER_GET(promoId);
    return ok({ products });
  });
}
