import { NextRequest } from "next/server";
import { z } from "zod";
import { count } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, paginated, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { buildCustomerListQuery } from "./lib/customer-query";

const createSchema = z.object({
  name: z.string().min(1, "name required"),
  email: z.string().email("valid email required"),
  phone: z.string().min(5, "phone required"),
});

// GET /api/admin/customers — paginated, sortable, searchable list
export async function GET(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(1);
    const params = parseListParams(req.url);
    const plan = buildCustomerListQuery(params);

    const rows = await db
      .select()
      .from(customers)
      .where(plan.where)
      .orderBy(plan.orderBy)
      .limit(plan.limit)
      .offset(plan.offset);

    const [{ value: total }] = await db
      .select({ value: count() })
      .from(customers)
      .where(plan.where);

    void admin;
    return ok(paginated(rows, total, params.page, params.pageSize));
  });
}

// POST /api/admin/customers — create customer
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(1);
    const body = createSchema.parse(await req.json());

    const [row] = await db
      .insert(customers)
      .values({ ...body, createdBy: admin.sub })
      .returning();

    return created(row);
  });
}
