import { NextRequest } from "next/server";
import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { addresses, customers } from "@/db/schema";
import { errorResponse, handle, ok } from "@/app/(customer-facing)/lib/http";
import { setCustomerCookie, getCustomerId } from "@/app/(customer-facing)/lib/customer-session";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(5),
  // Address is optional here: identity and addresses are saved independently.
  address: z
    .object({
      province: z.string().min(1),
      city: z.string().min(1),
      address: z.string().min(1),
      lat: z.number().optional(),
      lng: z.number().optional(),
      contact: z.string().optional(),
    })
    .optional(),
});

const LEAD_EMAIL = /@nutrina\.lead$/;
function mask(v: string, isLead: boolean): string {
  return isLead ? "" : v;
}

// POST /api/customers — complete/update customer info + delivery address.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = schema.parse(await req.json());
    const cookieId = await getCustomerId();

    let customerId: string | null = null;

    // Cookie identity (lead link or prior session) → trusted full update.
    if (cookieId) {
      const [c] = await db
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.id, cookieId))
        .limit(1);
      if (c) {
        // Email must not collide with a different customer.
        const [clash] = await db
          .select({ id: customers.id })
          .from(customers)
          .where(and(eq(customers.email, body.email), ne(customers.id, cookieId)))
          .limit(1);
        if (clash) return errorResponse("That email is already in use", 409);

        await db
          .update(customers)
          .set({ name: body.name, email: body.email, phone: body.phone })
          .where(eq(customers.id, cookieId));
        customerId = cookieId;
      }
    }

    // No cookie identity → upsert by email. Never overwrite phone here (this
    // path is unauthenticated and email is guessable).
    if (!customerId) {
      const [existing] = await db
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.email, body.email))
        .limit(1);
      if (existing) {
        await db
          .update(customers)
          .set({ name: body.name })
          .where(eq(customers.id, existing.id));
        customerId = existing.id;
      } else {
        const [row] = await db
          .insert(customers)
          .values({ name: body.name, email: body.email, phone: body.phone })
          .returning({ id: customers.id });
        customerId = row.id;
      }
    }

    // Optional inline address (first one becomes primary).
    if (body.address) {
      const existingAddrs = await db
        .select({ id: addresses.id })
        .from(addresses)
        .where(eq(addresses.ownerId, customerId));

      await db.insert(addresses).values({
        ownerId: customerId,
        province: body.address.province,
        city: body.address.city,
        address: body.address.address,
        lat: body.address.lat,
        lng: body.address.lng,
        contact: body.address.contact,
        isPrimary: existingAddrs.length === 0,
      });
    }

    await setCustomerCookie(customerId);
    return ok({ customerId });
  });
}

// GET /api/customers — current customer (from cookie), lead placeholders masked.
export async function GET() {
  return handle(async () => {
    const id = await getCustomerId();
    if (!id) return ok({ customer: null });
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, id),
      with: { addresses: true },
    });
    if (!customer) return ok({ customer: null });

    const isLead = LEAD_EMAIL.test(customer.email);
    return ok({
      customer: {
        ...customer,
        name: customer.name === "New lead" ? "" : customer.name,
        email: mask(customer.email, isLead),
        phone: customer.phone,
      },
    });
  });
}
