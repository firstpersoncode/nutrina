import { NextResponse } from 'next/server';
import { findCustomerByToken } from '@/app/(customer-facing)/api/repositories/customers';
import { setCustomerCookie } from '@/app/(customer-facing)/lib/customer-session';

const COOKIE = 'nutrina_customer';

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

// GET /api/customer/server/v1/auth/token?token=...&next=...
// Validates a lead token, sets the `nutrina_customer` cookie on the browser
// response, then 302-redirects to `next` (without the token in the URL).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token');
  const next = safePath(url.searchParams.get('next'));
  const target = new URL(next, url);

  const res = NextResponse.redirect(target);

  if (token) {
    const customer = await findCustomerByToken(token);
    if (customer?.id) {
      await setCustomerCookie(customer.id);
    }
  }

  return res;
}
