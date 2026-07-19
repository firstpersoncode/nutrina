import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listPromos, createPromo } from "@/app/(operational-dashboard)/api/repositories/promos";
import { promoWriteSchema } from "./lib/schema";

// GET /api/admin/client/v1/promos
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listPromos({
      ...params,
      filters: {
        label: searchParams.get("label") ?? undefined,
        status: searchParams.get("status") ?? undefined,
      },
    });
    return ok(result);
  });
}

// POST /api/admin/client/v1/promos
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = promoWriteSchema.parse(await req.json());
    const row = await createPromo({ ...body, createdBy: admin.sub });
    return created(row);
  });
}
