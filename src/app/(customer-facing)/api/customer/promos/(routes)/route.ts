import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { getLocaleFromRequest } from "@/app/(customer-facing)/lib/locale-request";
import { listActivePromos, getActivePromoLabels } from "@/app/(customer-facing)/api/customer/promos/repositories/promos";

// GET /api/customer/promos — paginated active promos for client-side
// fetching. The repository read underneath is Redis-cached (Layer 1) with
// locale-aware keys.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const { locale, defaultLocale } = await getLocaleFromRequest(req);
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 9));
    const label = sp.get("label") ?? undefined;

    const [result, allLabels] = await Promise.all([
      listActivePromos({ page, pageSize, label, locale, defaultLocale }),
      getActivePromoLabels(),
    ]);

    return ok({ ...result, allLabels });
  });
}
