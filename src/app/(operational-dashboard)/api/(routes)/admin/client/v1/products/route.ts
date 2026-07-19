import { NextRequest } from "next/server";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listProducts, createProduct } from "@/app/(operational-dashboard)/api/repositories/products";
import { productWriteSchema } from "./lib/schema";
import { productCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/client/v1/products
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const result = await listProducts({
      ...params,
      filters: {
        label: searchParams.get("label") ?? undefined,
        status: searchParams.get("status") ?? undefined,
      },
    });
    return ok(result);
  });
}

// POST /api/admin/client/v1/products
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = productWriteSchema.parse(await req.json());
    const row = await createProduct({ ...body, code: productCode(), createdBy: admin.sub });
    return created(row);
  });
}
