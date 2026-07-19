import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import { HANDLER_GET as _authenticateWithToken } from '../(routes)/customer/server/v1/auth/token/handler';
import { redirect } from 'next/navigation';
import { cache } from 'react';

const basePath = '/v1/auth';

export const authenticateWithToken = cache(async function authenticateWithToken(
  token: string,
  next: string,
): Promise<string> {
  const { redirectPath } = await serverGet<{ redirectPath: string }>(
    `${basePath}/token?token=${token}&next=${next}`,
    {
      cache: 'no-store',
      next: { revalidate: 0 },
    },
  );

  // const redirectPath = await _authenticateWithToken({ token, next });

  return redirect(redirectPath);
})
