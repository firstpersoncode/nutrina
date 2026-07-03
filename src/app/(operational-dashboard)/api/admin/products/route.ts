import { NextRequest } from "next/server";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, paginated, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { buildProductListQuery } from "./lib/product-query";
import { productWriteSchema } from "./lib/schema";
import { productCode } from "@/app/(operational-dashboard)/lib/code";

// GET /api/admin/products
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const plan = buildProductListQuery({
      ...params,
      filters: {
        label: searchParams.get("label") ?? undefined,
        status: searchParams.get("status") ?? undefined,
      },
    });

    const rows = await db
      .select()
      .from(products)
      .where(plan.where)
      .orderBy(plan.orderBy)
      .limit(plan.limit)
      .offset(plan.offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(products)
      .where(plan.where);

    return ok(paginated(rows, total, params.page, params.pageSize));
  });
}

// POST /api/admin/products
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = productWriteSchema.parse(await req.json());
    const [row] = await db
      .insert(products)
      .values({ ...body, code: productCode(), createdBy: admin.sub })
      .returning();
    return created(row);
  });
}
