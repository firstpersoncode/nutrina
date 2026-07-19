import { findCustomerById } from "@/app/(customer-facing)/api/repositories/customers";

export async function HANDLER_GET(id: string) {
  return (await findCustomerById(id)) ?? null;
}
