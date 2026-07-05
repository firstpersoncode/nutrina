import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, errorResponse, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listPages } from "./services/server";
import { pageWriteSchema } from "./lib/schema";
import { pageCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/pages — level 0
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

// POST /api/admin/pages — create a CMS page
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = pageWriteSchema.parse(await req.json());

    const existing = await db.query.pages.findFirst({ where: eq(pages.slug, body.slug) });
    if (existing) return errorResponse("Slug already in use", 409);

    const [row] = await db
      .insert(pages)
      .values({ ...body, code: pageCode(), createdBy: admin.sub })
      .returning();
    return created(row);
  });
}
