import { redirect } from 'next/navigation';
import { BASE_URL } from '../../lib/api-server';

const basePath = '/v1/auth';

export const authenticateWithToken = function authenticateWithToken(
  token: string,
  next: string,
): void {
  redirect(`${BASE_URL}${basePath}/token?token=${token}&next=${next}`);
};