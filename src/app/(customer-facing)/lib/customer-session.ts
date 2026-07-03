import "server-only";
import { cookies } from "next/headers";

const COOKIE = "nutrina_customer";

export async function setCustomerCookie(customerId: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, customerId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getCustomerId(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value ?? null;
}
