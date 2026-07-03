import { NextRequest } from "next/server";
import { z } from "zod";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { couriers } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, paginated, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { buildCourierListQuery } from "./lib/courier-query";

const createSchema = z.object({
  name: z.string().min(1, "name required"),
  phone: z.string().min(5, "phone required"),
});

// GET /api/admin/couriers
export async function GET(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const params = parseListParams(req.url);
    const plan = buildCourierListQuery(params);

    const rows = await db
      .select()
      .from(couriers)
      .where(plan.where)
      .orderBy(plan.orderBy)
      .limit(plan.limit)
      .offset(plan.offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(couriers)
      .where(plan.where);

    return ok(paginated(rows, total, params.page, params.pageSize));
  });
}

// POST /api/admin/couriers
export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireAdmin(1);
    const body = createSchema.parse(await req.json());
    const [row] = await db.insert(couriers).values(body).returning();
    return created(row);
  });
}
