import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import {
  getBlogBySlug,
} from '@/app/(customer-facing)/api/customer/blogs/server';
import { listPublishedBlogs as listPublishedBlogsRepo } from '@/app/(customer-facing)/api/customer/blogs/repositories/blogs';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { buildEntityMetadata } from '@/app/(customer-facing)/lib/seo';
import { BLOG_TEMPLATES } from '@/app/(customer-facing)/templates/blog';
import { PublicBlog } from '../lib/types';
import { memo, Suspense } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const blog = await getBlogBySlug(slug);
  if (!blog) return { title: 'Blog Post' };
  const { languages, defaultLanguage, companyName } = await getSiteConfig();
  return buildEntityMetadata({
    path: `/blog/${slug}`,
    locale,
    defaultLocale: defaultLanguage,
    languages,
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.description,
    keywords: blog.metaTags,
    ogType: 'article',
    siteName: companyName,
  });
}

export async function generateStaticParams() {
  const blogs = await listPublishedBlogsRepo({
    page: 1,
    pageSize: 1000,
    locale: 'en',
    defaultLocale: 'en',
  });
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

export default async function BlogTemplates({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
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
