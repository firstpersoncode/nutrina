import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, noContent, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  findOwnedAddress,
  updateAddress,
  deleteAddress,
} from "@/app/(customer-facing)/api/repositories/customers";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const updateSchema = z.object({
  province: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  contact: z.string().nullable().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/customers/address/:id — customer edits one of their addresses
export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;
    if (!(await findOwnedAddress(customerId, id))) {
      return errorResponse("Address not found", 404);
    }

    const body = updateSchema.parse(await req.json());
    const row = await updateAddress(id, body);
    await revalidate({ tags: [cacheTags.customer(customerId)] });
    return ok(row);
  });
}

// DELETE /api/customers/address/:id
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;
    if (!(await findOwnedAddress(customerId, id))) {
      return errorResponse("Address not found", 404);
    }

    await deleteAddress(id);
    await revalidate({ tags: [cacheTags.customer(customerId)] });
    return noContent();
  });
}
