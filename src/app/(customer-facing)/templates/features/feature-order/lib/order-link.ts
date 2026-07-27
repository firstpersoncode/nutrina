import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/app/(customer-facing)/lib/env";

export async function signOrderLink(productId: string): Promise<string> {
  return new SignJWT({ sub: productId, purpose: "order_link" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(env.jwtSecret()));
}


// Customer side only verifies the admin-issued order link token.
export async function verifyOrderLink(
  token: string,
): Promise<{ productId: string } | null> {
  try {
    if (!token) return null;
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(env.jwtSecret()),
    );
    const p = payload as { sub?: string; purpose?: string };
    if (p.purpose !== "order_link" || !p.sub) return null;
    return { productId: p.sub };
  } catch {
    return null;
  }
}
