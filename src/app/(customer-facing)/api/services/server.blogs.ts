// import { serverGet } from '@/app/(customer-facing)/lib/api-server';
import type { Paginated } from '@/app/(customer-facing)/lib/http';
import type { PublicBlog } from '@/app/(customer-facing)/api/repositories/types';
import { HANDLER_GET as _listPublishedBlogs } from '../(routes)/customer/server/v1/blogs/handler';
import { HANDLER_GET as _getBlogBySlug } from '../(routes)/customer/server/v1/blogs/[slug]/handler';
import { cache } from 'react';

// const basePath = '/v1/blogs'

export const getBlogBySlug = cache(async function getBlogBySlug(
  slug: string,
): Promise<PublicBlog | null> {
  // const { blog } = await serverGet<{ blog: PublicBlog | null }>(
  //   `${basePath}/${encodeURIComponent(slug)}`,
  // );
  // return blog;

  return _getBlogBySlug(slug);
});

export const listPublishedBlogs = cache(
  async function listPublishedBlogs(input: {
    page: number;
    pageSize: number;
  }): Promise<Paginated<PublicBlog>> {
    // return serverGet<Paginated<PublicBlog>>(
    //   `${basePath}?page=${input.page}&pageSize=${input.pageSize}`,
    // );

    return _listPublishedBlogs(input);
  },
);
