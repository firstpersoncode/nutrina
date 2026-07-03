import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/customers/address/:id/primary — set as the delivery (primary) address
export async function POST(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const customerId = await getCustomerId();
    if (!customerId) return errorResponse("Not authenticated", 401);
    const { id } = await params;

    const [addr] = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.ownerId, customerId)))
      .limit(1);
    if (!addr) return errorResponse("Address not found", 404);

    await db
      .update(addresses)
      .set({ isPrimary: false })
      .where(eq(addresses.ownerId, customerId));
    await db
      .update(addresses)
      .set({ isPrimary: true })
      .where(eq(addresses.id, id));

    return ok({ addressId: id });
  });
}
