import type { Paginated } from '@/app/(customer-facing)/lib/http';
import { HANDLER_GET as _listPublishedBlogs } from '../(routes)/customer/server/v1/blogs/handler';
import { HANDLER_GET as _getBlogBySlug } from '../(routes)/customer/server/v1/blogs/[slug]/handler';
import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';

// Layer 2 — Next.js Data Cache, tagged `blogs` for on-demand revalidation.
export const getBlogBySlug = cache(
  withNextCache(
    _getBlogBySlug,
    nextCacheKeyParts.blog.bySlug,
    { tags: [cacheTags.blogs] },
  ),
);

export const listPublishedBlogs = cache(
  withNextCache(
    _listPublishedBlogs,
    nextCacheKeyParts.blog.list,
    { tags: [cacheTags.blogs] },
  ),
);
