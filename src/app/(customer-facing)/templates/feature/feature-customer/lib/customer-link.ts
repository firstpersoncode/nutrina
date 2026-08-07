import "server-only";
import { jwtVerify } from "jose";
import { env } from "@/app/(customer-facing)/lib/env";

export async function verifyCustomerLink(
  token: string,
): Promise<{ leadToken: string; } | null> {
  try {
    if (!token) return null;
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(env.jwtSecret()),
    );
    const p = payload as { sub?: string; purpose?: string };
    if (p.purpose !== "customer_link" || !p.sub) return null;
    return { leadToken: p.sub };
  } catch {
    return null;
  }
}
