import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  getFeature,
  findFeatureBySlugExcluding,
  updateFeature,
  deleteFeature,
} from "@/app/(operational-dashboard)/api/admin/features/repositories/features";
import { featureWriteSchema } from "../../lib/schema";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const row = await getFeature(id);
    if (!row) return errorResponse("Feature not found", 404);
    return ok(row);
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    const body = featureWriteSchema.partial().parse(await req.json());

    if (body.slug) {
      const clash = await findFeatureBySlugExcluding(body.slug, id);
      if (clash) return errorResponse("Slug already in use", 409);
    }

    const row = await updateFeature(id, body);
    if (!row) return errorResponse("Feature not found", 404);
    return ok(row);
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(0);
    const { id } = await params;
    await deleteFeature(id);
    return noContent();
  });
}
