import { NextRequest } from 'next/server';
import { errorResponse, handle, ok } from '@/app/(customer-facing)/lib/http';
import { env } from '@/app/(customer-facing)/lib/env';
import { HANDLER_POST, type RevalidateBody } from './handler';

// POST /api/customer/server/v1/revalidate — on-demand cache purge.
// Secret-protected (bearer token); used by external content edits (admin
// dashboard, CMS) to invalidate the customer-facing catalog caches.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const auth = req.headers.get('authorization') ?? '';
    const secret = env.revalidateSecret();
    if (!secret || auth !== `Bearer ${secret}`) {
      return errorResponse('Unauthorized', 401);
    }

    const body = (await req.json().catch(() => ({}))) as RevalidateBody;
    if (!body.tags?.length && !body.paths?.length) {
      return errorResponse('Provide tags or paths to revalidate', 400);
    }

    await HANDLER_POST(body);
    return ok({ revalidated: true });
  });
}
