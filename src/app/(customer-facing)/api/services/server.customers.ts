import type { Customer } from '@/app/(customer-facing)/api/repositories/types';
import { getCustomerId } from '@/app/(customer-facing)/lib/customer-session';
import {
  findCustomerById,
  findCustomerByToken,
} from '@/app/(customer-facing)/api/repositories/customers';
import { cache } from 'react';

async function fetchCustomer(): Promise<Customer | null> {
  const id = await getCustomerId();
  if (!id) return null;
  return (await findCustomerById(id)) ?? null;
}

async function fetchCustomerById(id: string): Promise<Customer | null> {
  return (await findCustomerById(id)) ?? null;
}

async function fetchCustomerIdByToken(token: string): Promise<string | null> {
  if (!token) return null;
  const customer = await findCustomerByToken(token);
  return customer?.id ?? null;
}

export const getCustomer = cache(
  async function getCustomer(): Promise<Customer | null> {
    return fetchCustomer();
  },
);

export const getCustomerById = cache(async function getCustomerById(
  id: string,
): Promise<Customer | null> {
  return fetchCustomerById(id);
});

export const getCustomerIdByToken = cache(async function getCustomerIdByToken(
  token: string,
): Promise<string | null> {
  return fetchCustomerIdByToken(token);
});
