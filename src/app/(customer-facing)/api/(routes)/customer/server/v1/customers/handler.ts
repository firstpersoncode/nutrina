import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import { findCustomerById } from '@/app/(customer-facing)/api/repositories/customers';

export async function HANDLER_GET() {
  const id = await getCustomerId();
  if (!id) return null;
  return (await findCustomerById(id)) ?? null;
}
