import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { requireAdmin } from "@/app/(operational-dashboard)/lib/auth";
import { errorResponse, handle, noContent, ok } from "@/app/(operational-dashboard)/lib/http";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(5).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

// GET /api/admin/customers/:id — detail with addresses
export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;

    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, id),
      with: { addresses: true },
    });
    if (!customer) return errorResponse("Customer not found", 404);
    return ok(customer);
  });
}

// PATCH /api/admin/customers/:id — update
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(1);
    const { id } = await params;
    const body = updateSchema.parse(await req.json());

    const [row] = await db
      .update(customers)
      .set(body)
      .where(eq(customers.id, id))
      .returning();

    if (!row) return errorResponse("Customer not found", 404);
    return ok(row);
  });
}

// DELETE /api/admin/customers/:id — delete (access level > 8 only)
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    await requireAdmin(9); // "greater than 8"
    const { id } = await params;

    const [row] = await db
      .delete(customers)
      .where(eq(customers.id, id))
      .returning({ id: customers.id });

    if (!row) return errorResponse("Customer not found", 404);
    return noContent();
  });
}
