import "server-only";
import { SignJWT } from "jose";
import { env } from "@/app/(operational-dashboard)/lib/env";

export async function signCustomerLink(leadToken: string): Promise<string> {
  return new SignJWT({ sub: leadToken, purpose: "customer_link" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(env.jwtSecret()));
}
