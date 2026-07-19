import { findCustomerByToken } from "@/app/(customer-facing)/api/repositories/customers";

/**
 * Read-only: returns the customer id for a lead token, or null.
 * Cookie-setting lives at the HTTP boundary (Route Handler / Server Action),
 * not in this in-process handler — see `api/(routes)/.../auth/token/route.ts`.
 */
export async function HANDLER_GET(token: string): Promise<string | null> {
  if (!token) return null;
  const customer = await findCustomerByToken(token);
  return customer?.id ?? null;
}
