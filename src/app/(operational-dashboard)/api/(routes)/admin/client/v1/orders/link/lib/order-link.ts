import "server-only";
import { SignJWT } from "jose";
import { env } from "@/app/(operational-dashboard)/lib/env";

export async function signOrderLink(productId: string): Promise<string> {
  return new SignJWT({ sub: productId, purpose: "order_link" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(env.jwtSecret()));
}
