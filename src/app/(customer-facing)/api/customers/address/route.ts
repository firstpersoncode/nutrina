import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { created, errorResponse, handle } from "@/app/(customer-facing)/lib/http";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";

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

    const existing = await db
      .select({ id: addresses.id })
      .from(addresses)
      .where(eq(addresses.ownerId, customerId));

    const [row] = await db
      .insert(addresses)
      .values({
        ownerId: customerId,
        province: body.province,
        city: body.city,
        address: body.address,
        lat: body.lat ?? undefined,
        lng: body.lng ?? undefined,
        contact: body.contact ?? undefined,
        isPrimary: existing.length === 0, // first address is primary
      })
      .returning();

    return created(row);
  });
}
