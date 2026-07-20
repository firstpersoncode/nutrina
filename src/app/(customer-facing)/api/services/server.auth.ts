import { redirect } from 'next/navigation';
import { cache } from 'react';

const basePath = '/api/customer/server/v1/auth/token';

/**
 * Token-based auth: redirects the BROWSER to the Route Handler at
 * `/api/customer/server/v1/auth/token`, which validates the lead token,
 * sets the `nutrina_customer` cookie on the browser response (Route Handlers
 * can set cookies — server components and server-side fetch cannot), then
 * 302-redirects back to `next` without the token in the URL.
 */
export const authenticateWithToken = cache(async function authenticateWithToken(
  token: string,
  next: string,
): Promise<void> {
  const params = new URLSearchParams({ token, next });
  redirect(`${basePath}?${params.toString()}`);
});
