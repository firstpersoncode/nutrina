import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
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

  // Redirect using the product's user-facing code (never the uuid).
  const [product] = await db
    .select({ code: products.code })
    .from(products)
    .where(eq(products.id, link.productId))
    .limit(1);
  const productParam = product?.code ?? link.productId;

  return NextResponse.redirect(
    new URL(`/order?product=${productParam}`, env.appUrl()),
  );
}
