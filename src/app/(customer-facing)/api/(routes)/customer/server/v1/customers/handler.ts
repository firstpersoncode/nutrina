import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { findCustomerById } from "@/app/(customer-facing)/api/repositories/customers";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET() {
  const id = await getCustomerId();
  if (!id) return null;
  return (await findCustomerById(id)) ?? null;
});