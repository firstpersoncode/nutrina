import type { Customer } from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _getCustomer } from '../(routes)/customer/server/v1/customers/handler';
import { HANDLER_GET as _getCustomerById } from '../(routes)/customer/server/v1/customers/[id]/handler';
import { HANDLER_GET as _getCustomerIdByToken } from '../(routes)/customer/server/v1/customers/token/[token]/handler';
import { cache } from 'react';

// User-specific: React per-request dedup only. The Redis layer (Layer 1)
// lives in the repository, keyed by customer id/token and purged on
// customer/address mutations.
export const getCustomer = cache(
  async function getCustomer(): Promise<Customer | null> {
    return _getCustomer();
  },
);

export const getCustomerById = cache(async function getCustomerById(
  id: string,
): Promise<Customer | null> {
  return _getCustomerById(id);
});

export const getCustomerIdByToken = cache(async function getCustomerIdByToken(
  token: string,
): Promise<string | null> {
  return _getCustomerIdByToken(token);
});
