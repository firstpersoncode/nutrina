import {
  BlogCard,
  type BlogCardData,
} from '@/app/(customer-facing)/components/blog-card';
import { listPublishedBlogs } from '@/app/(customer-facing)/api/services/server.blogs';
import type { Paginated } from '@/app/(customer-facing)/lib/http';
import type { PublicBlog } from '@/app/(customer-facing)/api/repositories/types';
import BlogList from './components/blog-list';
import { memo } from 'react';

type BlogPageContent = {
  title?: string;
  tagline?: string;
  featuredTitle?: string;
  featured?: { codes?: string[]; items?: BlogCardData[] };
};

export const DEFAULT_BLOG_CONTENT: Record<string, unknown> = {
  title: 'Blog',
  tagline: 'Short reads on eating well.',
};

async function PageBlogTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const c = content as BlogPageContent;
  const featured = c.featured?.items ?? [];

  const initialData: Paginated<PublicBlog> = await listPublishedBlogs({
    page: 1,
    pageSize: 10,
  });

  return (
    <div className='mx-auto max-w-4xl px-4 py-8'>
      <header className='mb-8'>
        {c.title && (
          <h1 className='text-3xl font-bold tracking-tight'>{c.title}</h1>
        )}
        {c.tagline && <p className='mt-2 text-gray-600'>{c.tagline}</p>}

        {featured.length > 0 && (
          <section className='mt-8'>
            {c.featuredTitle && (
              <h2 className='mb-4 text-lg font-semibold'>{c.featuredTitle}</h2>
                )}
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              {featured.map((b) => (
                <BlogCard key={b.id} blog={b} />
              ))}
            </div>
          </section>
        )}
      </header>
      <BlogList initialData={initialData} />
    </div>
  );
}

export default memo(PageBlogTemplate);
