import { cache } from 'react';
import { withNextCache } from '@/app/(customer-facing)/lib/next-cache';
import { cacheTags, nextCacheKeyParts } from '@/app/(customer-facing)/lib/cacheKeys';
import { getLocaleContext } from '@/app/(customer-facing)/lib/i18n-server';
import { listPublishedBlogs as _repoListPublishedBlogs } from '@/app/(customer-facing)/api/customer/blogs/repositories/blogs';
import { getPublicBlogBySlug as _repoGetPublicBlogBySlug } from '@/app/(customer-facing)/api/customer/blogs/repositories/blogs';

async function _listPublishedBlogs(input: {
  page: number;
  pageSize: number;
  locale: string;
  defaultLocale: string;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 10);
  return _repoListPublishedBlogs({ page, pageSize, locale: input.locale, defaultLocale: input.defaultLocale });
}

async function _getBlogBySlug(slug: string, locale: string, defaultLocale: string) {
  return _repoGetPublicBlogBySlug(slug, locale, defaultLocale);
}

const _cachedListPublishedBlogs = withNextCache(
  _listPublishedBlogs,
  nextCacheKeyParts.blog.list,
  { tags: [cacheTags.blogs] },
);

const _cachedGetBlogBySlug = withNextCache(
  _getBlogBySlug,
  nextCacheKeyParts.blog.bySlug,
  { tags: [cacheTags.blogs] },
);

export const getBlogBySlug = cache(async (slug: string) => {
  const { locale, defaultLocale } = await getLocaleContext();
  return _cachedGetBlogBySlug(slug, locale, defaultLocale);
});

export const listPublishedBlogs = cache(
  async (input: { page: number; pageSize: number }) => {
    const { locale, defaultLocale } = await getLocaleContext();
    return _cachedListPublishedBlogs({ ...input, locale, defaultLocale });
  },
);
