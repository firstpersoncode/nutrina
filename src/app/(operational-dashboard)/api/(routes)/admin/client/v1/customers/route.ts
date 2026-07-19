import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { created, handle, ok, paginated, parseListParams } from "@/app/(operational-dashboard)/lib/http";
import { listCustomers, createCustomer } from "@/app/(operational-dashboard)/api/repositories/customers";

const createSchema = z.object({
  name: z.string().min(1, "name required"),
  email: z.string().email("valid email required"),
  phone: z.string().min(5, "phone required"),
});

// GET /api/admin/client/v1/customers — paginated, sortable, searchable list
export async function GET(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(1);
    const params = parseListParams(req.url);

    const result = await listCustomers(params);

    void admin;
    return ok(result);
  });
}

// POST /api/admin/client/v1/customers — create customer
export async function POST(req: NextRequest) {
  return handle(async () => {
    const admin = await requireAdmin(1);
    const body = createSchema.parse(await req.json());

    const row = await createCustomer({ ...body, createdBy: admin.sub });

    return created(row);
  });
}
