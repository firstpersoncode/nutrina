import { listPublishedBlogs } from '@/app/(customer-facing)/api/services/server.blogs';
import { BlogCard } from '@/app/(customer-facing)/components/blog-card';
import { Pager } from '@/app/(customer-facing)/components/pager';
import { memo } from 'react';

async function BlogList({
  searchParams,
}: {
  searchParams?: Record<string, string | undefined>;
}) {
  const sp = searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);
  const result = await listPublishedBlogs({ page, pageSize: 10 });

  return (
    <div>
      {result.data.length === 0 ? (
        <p className='text-gray-500'>No posts yet.</p>
      ) : (
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          {result.data.map((b) => (
            <BlogCard key={b.id} blog={b} />
          ))}
        </div>
      )}
      <Pager
        basePath='/blog'
        searchParams={sp}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  );
}

export default memo(BlogList);
