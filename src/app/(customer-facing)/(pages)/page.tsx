import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicPageBySlug } from '@/app/(customer-facing)/lib/catalog';
import { PAGE_TEMPLATES } from './(templates)/[...slug]/templates';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPageBySlug('home');
  if (!page) return { title: 'Page' };
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description || undefined,
  };
}

export default async function CmsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const page = await getPublicPageBySlug('home');
  if (!page) notFound();

  const Renderer = PAGE_TEMPLATES[page.template];
  if (!Renderer) notFound();

  const sp = await searchParams;

  return (
    <Renderer
      content={page.content as Record<string, unknown>}
      searchParams={sp}
    />
  );
}
