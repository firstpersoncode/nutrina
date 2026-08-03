import { NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, handle, ok, noStoreOk } from "@/app/(customer-facing)/lib/http";
import { setCustomerCookie, getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { revalidate } from "@/app/(customer-facing)/lib/cache-invalidation";
import { cacheTags } from "@/app/(customer-facing)/lib/cacheKeys";
import {
  findCustomerById,
  findCustomerByEmailClash,
  updateCustomer,
  findCustomerByEmail,
  createCustomer,
  listAddressesForOwner,
  createAddress,
} from "@/app/(customer-facing)/api/customer/customers/repositories/customers";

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
      const c = await findCustomerById(cookieId);
      if (c) {
        // Email must not collide with a different customer.
        const clash = await findCustomerByEmailClash(body.email, cookieId);
        if (clash) return errorResponse("That email is already in use", 409);

        await updateCustomer(cookieId, { name: body.name, email: body.email, phone: body.phone });
        customerId = cookieId;
      }
    }

    // No cookie identity → upsert by email. Never overwrite phone here (this
    // path is unauthenticated and email is guessable).
    if (!customerId) {
      const existing = await findCustomerByEmail(body.email);
      if (existing) {
        await updateCustomer(existing.id, { name: body.name });
        customerId = existing.id;
      } else {
        customerId = await createCustomer({ name: body.name, email: body.email, phone: body.phone });
      }
    }

    // Optional inline address (first one becomes primary).
    if (body.address) {
      const existingAddrs = await listAddressesForOwner(customerId);

      await createAddress({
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
    // Layer 1/2 purge: customer read is cached by id.
    await revalidate({ tags: [cacheTags.customer(customerId)] });
    return ok({ customerId });
  });
}

// GET /api/customers — current customer (from cookie), lead placeholders masked.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const id = await getCustomerId();
    if (!id) return ok({ customer: null });
    const customer = await findCustomerById(id);
    if (!customer) return ok({ customer: null });

    const isLead = LEAD_EMAIL.test(customer.email);
    return noStoreOk({
      customer: {
        ...customer,
        name: customer.name === "New lead" ? "" : customer.name,
        email: mask(customer.email, isLead),
        phone: customer.phone,
      },
    });
  });
}
