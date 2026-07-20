'use client';

import { useSearchParams } from 'next/navigation';
import { useQueryBlogs } from '@/app/(customer-facing)/api/services/client.blogs';
import type { Paginated } from '@/app/(customer-facing)/lib/http';
import type { PublicBlog } from '@/app/(customer-facing)/api/repositories/types';
import { BlogCard } from '@/app/(customer-facing)/components/blog-card';
import { Pager } from '@/app/(customer-facing)/components/pager';
import { useMemo } from 'react';

export default function BlogList({
  initialData,
}: {
  initialData?: Paginated<PublicBlog>;
}) {
  const sp = useSearchParams();
  const page = Math.max(1, Number(sp.get('page')) || 1);

  const {
    data: blogs,
    isLoading,
  } = useQueryBlogs({ page, pageSize: 10 });

  const data = useMemo(() => {
    if (!blogs?.data?.length) return initialData;
    return blogs;
  }, [blogs]);

  return (
    <div>
      {isLoading ? (
        <p className='text-gray-500'>Loading…</p>
      ) : data && data.data.length === 0 ? (
        <p className='text-gray-500'>No posts yet.</p>
      ) : (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          {data?.data.map((b) => (
            <BlogCard key={b.id} blog={b} />
          ))}
        </div>
      )}
      <Pager
        basePath='/blog'
        page={data?.page ?? page}
        totalPages={data?.totalPages ?? 1}
      />
    </div>
  );
}
