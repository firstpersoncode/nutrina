import { NextRequest } from "next/server";
import { handle, ok } from "@/app/(customer-facing)/lib/http";
import { listPublishedBlogs } from "@/app/(customer-facing)/api/repositories/blogs";

// GET /api/customer/client/v1/blogs — paginated published blogs for client-side
// fetching. The repository read underneath is Redis-cached (Layer 1).
export async function GET(req: NextRequest) {
  return handle(async () => {
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 10));

    const result = await listPublishedBlogs({ page, pageSize });
    return ok(result);
  });
}
