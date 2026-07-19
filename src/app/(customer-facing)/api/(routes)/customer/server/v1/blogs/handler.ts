import { listPublishedBlogs } from '@/app/(customer-facing)/api/repositories/blogs';
import { cache } from 'react';

export const HANDLER_GET = cache(async function HANDLER_GET(input: {
  page: number;
  pageSize: number;
}) {
  const page = Math.max(1, input.page || 1);
  const pageSize = Math.max(1, input.pageSize || 10);
  return listPublishedBlogs({ page, pageSize });
});
