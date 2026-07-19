
import { setCustomerCookie } from '@/app/(customer-facing)/lib/customer-session';
import { findCustomerByToken } from '@/app/(customer-facing)/api/repositories/customers';
import { cache } from 'react';

/**
 * Token-based auth: validates a lead token, sets the `nutrina_customer`
 * cookie (Route Handlers can modify cookies — server components cannot),
 * then redirects back to `next` without the token in the URL.
 *
 * If the token is missing/invalid, no cookie is set and we still redirect
 * to `next` so the page renders its "new user" state.
 */
export const HANDLER_GET = cache(async function HANDLER_GET({
  token,
  next,
}: {
  token: string;
  next: string;
}) {
  if (token) {
    const customer = await findCustomerByToken(token);
    if (customer) {
      await setCustomerCookie(customer.id);
    }
  }

  return safePath(next);
});

/** Only allow same-origin relative paths; block protocol-relative `//host`. */
function safePath(next: string | null): string {
  if (
    !next ||
    !next.startsWith('/') ||
    next.startsWith('//') ||
    next.startsWith('/\\')
  ) {
    return '/';
  }
  return next;
}
