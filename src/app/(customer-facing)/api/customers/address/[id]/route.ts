import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { errorResponse, handle, noContent, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";

const updateSchema = z.object({
  province: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  contact: z.string().nullable().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

async function ownedAddress(customerId: string, id: string) {
  const [row] = await db
    .select({ id: addresses.id })
    .from(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.ownerId, customerId)))
    .limit(1);
  return row ?? null;
}

// PATCH /api/customers/address/:id — customer edits one of their addresses
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;
    if (!(await ownedAddress(customerId, id))) {
      return errorResponse("Address not found", 404);
    }

    const body = updateSchema.parse(await req.json());
    const [row] = await db
      .update(addresses)
      .set(body)
      .where(eq(addresses.id, id))
      .returning();
    return ok(row);
  });
}

// DELETE /api/customers/address/:id
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;
    if (!(await ownedAddress(customerId, id))) {
      return errorResponse("Address not found", 404);
    }

    await db.delete(addresses).where(eq(addresses.id, id));
    return noContent();
  });
}
