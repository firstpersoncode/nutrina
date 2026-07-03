import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { setCustomerCookie } from "@/app/(customer-facing)/lib/customer-session";
import { env } from "@/app/(customer-facing)/lib/env";

// GET /l/:token — lead capture entry. Resolves the token to a customer, sets
// the identity cookie, and redirects to the info form to complete/update.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  const [customer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(eq(customers.leadToken, token))
    .limit(1);

  if (customer) {
    await setCustomerCookie(customer.id);
  }

  return NextResponse.redirect(new URL("/customer-info", env.appUrl()));
}
