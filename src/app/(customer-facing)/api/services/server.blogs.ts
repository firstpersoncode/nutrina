import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { listPublishedBlogs as _repoListPublishedBlogs } from '@/app/(customer-facing)/api/repositories/blogs';
import { getPublicBlogBySlug as _repoGetPublicBlogBySlug } from '@/app/(customer-facing)/api/repositories/blogs';

async function _listPublishedBlogs(input: { page: number; pageSize: number }) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 10);
  return _repoListPublishedBlogs({ page, pageSize });
}

async function _getBlogBySlug(slug: string) {
  return _repoGetPublicBlogBySlug(slug);
}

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
