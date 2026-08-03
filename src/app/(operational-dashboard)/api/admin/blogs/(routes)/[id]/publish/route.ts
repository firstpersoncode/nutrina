import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { publishBlog } from "@/app/(operational-dashboard)/api/admin/blogs/repositories/blogs";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/blogs/:id/publish — publish (or unpublish with ?unpublish=1)
export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const { id } = await params;
    const unpublish = new URL(req.url).searchParams.get("unpublish") === "1";

    const row = await publishBlog(id, admin.sub, unpublish);

    if (!row) return errorResponse("Blog not found", 404);
    return ok(row);
  });
}
