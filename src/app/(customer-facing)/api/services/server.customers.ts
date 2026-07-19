// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { Customer } from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _getCustomer } from '../(routes)/customer/server/v1/customers/handler';
import { HANDLER_GET as _getCustomerById } from '../(routes)/customer/server/v1/customers/[id]/handler';
import { HANDLER_GET as _getCustomerIdByToken } from '../(routes)/customer/server/v1/customers/token/[token]/handler';

// const basePath = "/v1/customers"

export async function getCustomer(): Promise<Customer | null> {
  // const { customer } = await serverGet<{ customer: Customer | null }>(
  //   basePath,
  // );
  // return customer;

  return _getCustomer();
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  // const { customer } = await serverGet<{ customer: Customer | null }>(
  //   `${basePath}/${id}`,
  // );
  // return customer;

  return _getCustomerById(id);
}

export async function getCustomerIdByToken(
  token: string,
): Promise<string | null> {
  // const { customer } = await serverGet<{ customer: string | null }>(
  //   `${basePath}/token/${token}`,
  // );
  // return customer;

  return _getCustomerIdByToken(token);
}
