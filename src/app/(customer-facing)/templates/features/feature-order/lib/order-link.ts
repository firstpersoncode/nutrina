import "server-only";
import { jwtVerify } from "jose";
import { env } from "@/app/(customer-facing)/lib/env";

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
