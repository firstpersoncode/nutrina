import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { getLocaleFromRequest } from "@/app/(customer-facing)/lib/locale-request";
import { listPublishedBlogs } from "@/app/(customer-facing)/api/customer/blogs/repositories/blogs";

// GET /api/customer/blogs — paginated published blogs for client-side
// fetching. The repository read underneath is Redis-cached (Layer 1) with
// locale-aware keys.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const { locale, defaultLocale } = await getLocaleFromRequest(req);
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 10));

    const result = await listPublishedBlogs({ page, pageSize, locale, defaultLocale });
    return ok(result);
  });
}
