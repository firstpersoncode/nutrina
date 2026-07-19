import { findCustomerById } from "@/app/(customer-facing)/api/repositories/customers";
import { cache } from "react";

export const HANDLER_GET = cache(async function HANDLER_GET(id: string) {
  return (await findCustomerById(id)) ?? null;
});
