import { revalidate } from '@/app/(customer-facing)/lib/cache-invalidation';
import { cacheTags } from '@/app/(customer-facing)/lib/cacheKeys';

export interface RevalidateBody {
  tags?: string[];
  paths?: string[];
}

// Whitelisted tags so the endpoint can't be used to purge unrelated
// Next.js cache entries. Maps a friendly alias to its concrete tag(s).
const TAG_ALIASES: Record<string, string[]> = {
  products: [cacheTags.products],
  promos: [cacheTags.promos],
  blogs: [cacheTags.blogs],
  pages: [cacheTags.pages],
  'site-config': [cacheTags.siteConfig],
  'payment-methods': [cacheTags.paymentMethods],
  search: [cacheTags.search],
};

/**
 * On-demand revalidation endpoint for catalog data mutated outside this
 * module (e.g. admin dashboard content edits). POST with a bearer token
 * (REVALIDATE_SECRET) and a body of `{ tags: ['products', ...] }` and/or
 * `{ paths: ['/products'] }`.
 */
export async function HANDLER_POST(body: RevalidateBody): Promise<void> {
  const resolvedTags = (body.tags ?? []).flatMap((t) => TAG_ALIASES[t] ?? []);
  await revalidate({ tags: resolvedTags, paths: body.paths ?? [] });
}
