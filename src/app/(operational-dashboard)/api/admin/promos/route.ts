import { NextRequest } from "next/server";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { promos } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, paginated, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { buildPromoListQuery } from "./lib/promo-query";
import { promoWriteSchema } from "./lib/schema";

// GET /api/admin/promos
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(0);
    const params = parseListParams(req.url);
    const { searchParams } = new URL(req.url);
    const plan = buildPromoListQuery({
      ...params,
      filters: {
        label: searchParams.get("label") ?? undefined,
        status: searchParams.get("status") ?? undefined,
      },
    });

    const rows = await db
      .select()
      .from(promos)
      .where(plan.where)
      .orderBy(plan.orderBy)
      .limit(plan.limit)
      .offset(plan.offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(promos)
      .where(plan.where);

    return ok(paginated(rows, total, params.page, params.pageSize));
  });
}

// POST /api/admin/promos
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(0);
    const body = promoWriteSchema.parse(await req.json());
    const [row] = await db
      .insert(promos)
      .values({ ...body, createdBy: admin.sub })
      .returning();
    return created(row);
  });
}
