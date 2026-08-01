import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, ok } from "@/app/(operational-dashboard)/lib/http";
import { publishFeature } from "@/app/(operational-dashboard)/api/admin/features/repositories/features";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/admin/features/:id/publish — toggle publish (?unpublish=1 reverses)
export async function POST(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const { id } = await params;
    const unpublish = new URL(req.url).searchParams.get("unpublish");

    const row = await publishFeature(id, admin.sub, !!unpublish);

    if (!row) return errorResponse("Feature not found", 404);
    return ok(row);
  });
}
