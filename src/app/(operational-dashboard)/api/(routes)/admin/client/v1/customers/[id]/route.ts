import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";
import {
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/app/(operational-dashboard)/api/repositories/customers";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(5).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

// GET /api/admin/client/v1/customers/:id — detail with addresses
export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;

    const customer = await getCustomer(id);
    if (!customer) return errorResponse("Customer not found", 404);
    return ok(customer);
  });
}

// PATCH /api/admin/client/v1/customers/:id — update
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const body = updateSchema.parse(await req.json());

    const row = await updateCustomer(id, body);

    if (!row) return errorResponse("Customer not found", 404);
    return ok(row);
  });
}

// DELETE /api/admin/client/v1/customers/:id — delete (access level > 8 only)
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9); // "greater than 8"
    const { id } = await params;

    const row = await deleteCustomer(id);

    if (!row) return errorResponse("Customer not found", 404);
    return noContent();
  });
}
