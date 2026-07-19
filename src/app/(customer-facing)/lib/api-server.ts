import 'server-only';
import { env } from '@/app/(customer-facing)/lib/env';

/** Server-side fetch wrapper for calling same-origin API routes from server components. */
async function serverFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const res = await fetch(`${env.appUrl()}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    next: { revalidate: 60, ...init?.next },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res;
}

const BASE_URL = '/api/customer/server';

export const serverGet = async function serverGet<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await serverFetch(`${BASE_URL}${path}`, init);
  if (res.headers.get('content-type')?.includes('application/json')) {
    return (await res.json()) as T;
  }

  return undefined as unknown as T;
}