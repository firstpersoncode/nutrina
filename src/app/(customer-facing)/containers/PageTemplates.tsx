import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getAllPages,
  getPageBySlug,
} from '@/app/(customer-facing)/api/services/server.pages';
import { PAGE_TEMPLATES } from '@/app/(customer-facing)/templates/pages';
import { memo } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug?.join('/') ?? 'home');
  if (!page) return { title: 'Page' };
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description || undefined,
  };
}

export async function generateStaticParams() {
  const pages = await getAllPages();
  return (pages ?? [])
    .filter((page) => page.slug)
    .map((page) => ({
      slug: page.slug!.split('/'),
    }));
}

const Template = memo(function PageTemplate({
  template,
  searchParams,
  content,
  pathname,
}: {
  template: string;
  searchParams: Record<string, string | undefined>;
  content: Record<string, unknown>;
  pathname: string;
}) {
  const Comp = PAGE_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp content={content} searchParams={searchParams} pathname={pathname} />;
});

export default async function Pages({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug?.join('/') ?? 'home');
  if (!page) notFound();

  const sp = await searchParams;
  const pathname = '/' + (slug?.join('/') ?? '');

  return (
    <Template
      template={page.template}
      content={page.content as Record<string, unknown>}
      searchParams={sp}
      pathname={pathname}
    />
  );
}

Pages.displayName = 'Pages';
