import { NextRequest, NextResponse } from "next/server";
import { verifyOrderLink } from "@/app/(customer-facing)/lib/order-link";
import { setCustomerCookie } from "@/app/(customer-facing)/lib/customer-session";
import { env } from "@/app/(customer-facing)/lib/env";

// GET /o/:token — order link entry. Verifies the rotated token, cookies the
// customer identity, and redirects to the order form for the bound product.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const link = await verifyOrderLink(token);

  if (!link) {
    return NextResponse.redirect(new URL("/products", env.appUrl()));
  }

  await setCustomerCookie(link.customerId);
  return NextResponse.redirect(
    new URL(`/order?product=${link.productId}`, env.appUrl()),
  );
}
