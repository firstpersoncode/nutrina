import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { getLocaleFromRequest } from "@/app/(customer-facing)/lib/locale-request";
import { searchPublic } from "@/app/(customer-facing)/api/customer/search/repositories/search";

// GET /api/customer/search?q=...&locale=... — catalog search for
// client-side fetching. The repository read underneath is Redis-cached
// (Layer 1) with locale-aware keys.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const { locale, defaultLocale } = await getLocaleFromRequest(req);
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q") ?? "";
    const results = await searchPublic(q, locale, defaultLocale);
    return ok(results);
  });
}
