import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { publishPage } from "@/app/(operational-dashboard)/api/admin/pages/repositories/pages";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/pages/:id/publish — toggle publish (?unpublish=1 reverses)
export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const { id } = await params;
    const unpublish = new URL(req.url).searchParams.get("unpublish");

    const row = await publishPage(id, admin.sub, !!unpublish);

    if (!row) return errorResponse("Page not found", 404);
    return ok(row);
  });
}
