import { NextRequest } from "next/server";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import {
  findOwnedAddress,
  setPrimaryAddress,
} from "@/app/(customer-facing)/api/repositories/customers";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/customers/address/:id/primary — set as the delivery (primary) address
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;

    const addr = await findOwnedAddress(customerId, id);
    if (!addr) return errorResponse("Address not found", 404);

    await setPrimaryAddress(customerId, id);

    await revalidate({ tags: [cacheTags.customer(customerId)] });
    return ok({ addressId: id });
  });
}
