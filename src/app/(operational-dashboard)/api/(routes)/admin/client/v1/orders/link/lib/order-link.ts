import "server-only";
import { SignJWT } from "jose";
import { env } from "@/app/(operational-dashboard)/lib/env";

// Admin side signs order links (rotated token binding customer + product).
export async function signOrderLink(customerId: string, productId: string): Promise<string> {
  return new SignJWT({ sub: customerId, productId, purpose: "order_link" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(env.jwtSecret()));
}
