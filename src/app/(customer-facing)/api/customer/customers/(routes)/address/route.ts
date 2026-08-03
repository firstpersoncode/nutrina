import { NextRequest } from "next/server";
import { z } from "zod";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  listAddressesForOwner,
  createAddress,
} from "@/app/(customer-facing)/api/customer/customers/repositories/customers";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

const createSchema = z.object({
  province: z.string().min(1),
  city: z.string().min(1),
  address: z.string().min(1),
  lat: z.number().nullable().optional(),
  lng: z.number().nullable().optional(),
  contact: z.string().nullable().optional(),
});

// POST /api/customers/address — create a new address for the current customer
export async function POST(req: NextRequest) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);

    const body = createSchema.parse(await req.json());

    const existing = await listAddressesForOwner(customerId);

    const row = await createAddress({
      ownerId: customerId,
      province: body.province,
      city: body.city,
      address: body.address,
      lat: body.lat ?? undefined,
      lng: body.lng ?? undefined,
      contact: body.contact ?? undefined,
      isPrimary: existing.length === 0, // first address is primary
    });

    await revalidate({ tags: [cacheTags.customer(customerId)] });
    return created(row);
  });
}
