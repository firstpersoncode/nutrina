import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, errorResponse, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listFeatures, findFeatureBySlug, createFeature } from "@/app/(operational-dashboard)/api/admin/features/repositories/features";
import { featureWriteSchema } from "../lib/schema";
import { featureCode } from "@/app/(operational-dashboard)/lib/code";

export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listFeatures({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = featureWriteSchema.parse(await req.json());

    const existing = await findFeatureBySlug(body.slug);
    if (existing) return errorResponse("Slug already in use", 409);

    const row = await createFeature({ ...body, code: featureCode(), createdBy: admin.sub });
    return created(row);
  });
}
