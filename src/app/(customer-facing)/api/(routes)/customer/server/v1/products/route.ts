import { cachedOk, handle } from "@/app/(customer-facing)/lib/http";
import { HANDLER_GET } from "./handler";

export async function GET(req: Request) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const result = await HANDLER_GET({
      page: Number(sp.get("page")),
      pageSize: Number(sp.get("pageSize")),
      labels: sp.get("labels")?.split(",").filter(Boolean) ?? [],
      promoCode: sp.get("promo") ?? undefined,
      q: sp.get("q") ?? undefined,
    });
    return cachedOk(result, { sMaxage: 300, swr: 600, maxAge: 60 });
  });
}
