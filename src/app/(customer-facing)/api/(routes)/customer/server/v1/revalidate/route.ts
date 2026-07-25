import { NextRequest } from 'next/server';
import { errorResponse, handle, ok } from '@/app/(customer-facing)/lib/http';
import { env } from '@/app/(customer-facing)/lib/env';
import { revalidate } from '@/app/(customer-facing)/lib/cache-invalidation';
import { cacheTags } from '@/app/(customer-facing)/lib/cacheKeys';

interface RevalidateBody {
  tags?: string[];
  paths?: string[];
}

const TAG_ALIASES: Record<string, string[]> = {
  products: [cacheTags.products],
  promos: [cacheTags.promos],
  blogs: [cacheTags.blogs],
  pages: [cacheTags.pages],
  features: [cacheTags.features],
  'site-config': [cacheTags.siteConfig],
  'payment-methods': [cacheTags.paymentMethods],
  search: [cacheTags.search],
};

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

async function HANDLER_POST(body: RevalidateBody): Promise<void> {
  const resolvedTags = (body.tags ?? []).flatMap((t) => TAG_ALIASES[t] ?? []);
  await revalidate({ tags: resolvedTags, paths: body.paths ?? [] });
}
