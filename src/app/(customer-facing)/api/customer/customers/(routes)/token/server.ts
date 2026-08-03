import { redirect } from 'next/navigation';

const BASE_URL = '/api/customer';

export const authenticateWithToken = function authenticateWithToken(
  token: string,
  next: string,
): void {
  redirect(`${BASE_URL}/customers/token?token=${token}&next=${next}`);
};
