import type { Customer } from '@/app/(customer-facing)/lib/types';
import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import { findCustomerById } from '@/app/(customer-facing)/api/customer/customers/repositories/customers';
import { cache } from 'react';

async function fetchCustomer(): Promise<Customer | null> {
  const id = await getCustomerId();
  if (!id) return null;
  return (await findCustomerById(id)) ?? null;
}

export const getCustomer = cache(
  async function getCustomer(): Promise<Customer | null> {
    return fetchCustomer();
  },
);
