import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, errorResponse, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listPages, findPageBySlug, createPage } from "@/app/(operational-dashboard)/api/repositories/pages";
import { pageWriteSchema } from "./lib/schema";
import { pageCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/client/v1/pages — level 0
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listPages({
      ...params,
      filters: { status: searchParams.get("status") ?? undefined },
    });
    return ok(result);
  });
}

// POST /api/admin/client/v1/pages — create a CMS page
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = pageWriteSchema.parse(await req.json());

    const existing = await findPageBySlug(body.slug);
    if (existing) return errorResponse("Slug already in use", 409);

    const row = await createPage({ ...body, code: pageCode(), createdBy: admin.sub });
    return created(row);
  });
}
