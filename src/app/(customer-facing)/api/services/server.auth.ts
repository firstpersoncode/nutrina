// import { apiServer } from '@/app/(customer-facing)/lib/api-server';
import { redirect } from 'next/navigation';
import { BASE_URL } from '../../lib/api-server';
// import { findCustomerByToken } from '../repositories/customers';
// import { setCustomerCookie } from '../../lib/customer-session';
const basePath = '/v1/auth/token';

export const authenticateWithToken = async function authenticateWithToken(
  token: string,
  next: string,
): Promise<void> {
  // await apiServer.get(basePath, {
  //   params: { token, next },
  // });

  // if (token) {
  //   const customer = await findCustomerByToken(token);
  //   if (customer) {
  //     setCustomerCookie(customer.id);
  //   }
  // }

  redirect(`${BASE_URL}${basePath}?token=${token}&next=${next}`);
};
