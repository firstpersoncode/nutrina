import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  listPublishedBlogs,
  getBlogBySlug,
} from '@/app/(customer-facing)/api/services/server.blogs';
import { BLOG_TEMPLATES } from '@/app/(customer-facing)/templates/blog';
import { PublicBlog } from '../api/repositories/types';
import { memo, Suspense } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: 'Blog Post' };
  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.description || undefined,
  };
}

export async function generateStaticParams() {
  const blogs = await listPublishedBlogs({ page: 1, pageSize: 1000 });
  // `/blog/[slug]` is a single dynamic segment, so slug must be a string
  // (NOT split into an array — that shape is for catch-all `[...slug]`).
  return (blogs?.data ?? [])
    .filter((blog) => blog.slug && !blog.slug.includes('/'))
    .map((blog) => ({
      slug: blog.slug!,
    }));
}

const Template = memo(function BlogTemplate({
  template,
  blog,
  content,
}: {
  template: string;
  blog: PublicBlog;
  content: Record<string, unknown>;
}) {
  const Comp = BLOG_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp blog={blog} content={content} />;
});

export default async function BlogDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  if (!blog) notFound();

  return (
    <Suspense>
      <Template
        template={blog.template}
        blog={blog}
        content={blog.content as Record<string, unknown>}
      />
    </Suspense>
  );
}

BlogDetails.displayName = 'BlogDetails';
