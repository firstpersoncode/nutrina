import { NextResponse } from 'next/server';
import { findCustomerByToken } from '@/app/(customer-facing)/api/customer/customers/repositories/customers';
import { setCustomerCookie } from '@/app/(customer-facing)/lib/customer-session';
import { safePath } from './lib/safePath';

// GET /api/customer/customers/token?token=...&next=...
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
