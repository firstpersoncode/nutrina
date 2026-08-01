import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { getLocaleFromRequest } from "@/app/(customer-facing)/lib/locale-request";
import { listActiveProducts, getActiveProductLabels } from "@/app/(customer-facing)/api/customer/products/repositories/products";

// GET /api/customer/products — paginated products for client-side
// fetching (React Query). No auth required (public catalog). The repository
// read underneath is Redis-cached (Layer 1) with locale-aware keys.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const { locale, defaultLocale } = await getLocaleFromRequest(req);
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 12));
    const labels = sp.get("labels")?.split(",").filter(Boolean) ?? [];
    const promoCode = sp.get("promo") ?? undefined;
    const q = sp.get("q") ?? undefined;

    const [result, allLabels] = await Promise.all([
      listActiveProducts({ page, pageSize, labels, promoCode, q, locale, defaultLocale }),
      getActiveProductLabels(),
    ]);

    return ok({ ...result, allLabels });
  });
}
