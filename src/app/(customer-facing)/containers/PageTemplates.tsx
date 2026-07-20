import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Suspense } from 'react';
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
  content,
}: {
  template: string;
  content: Record<string, unknown>;
}) {
  const Comp = PAGE_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp content={content} />;
});

// NOTE: This server component does NOT read `searchParams` — that would force
// the entire [...slug] route dynamic (no-store). Templates that need query
// params read them client-side via useSearchParams() in their own client
// components, wrapped in <Suspense> to satisfy static generation.
export default async function Pages({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = await getPageBySlug(slug?.join('/') ?? 'home');
  if (!page) notFound();

  return (
    <Suspense>
      <Template
        template={page.template}
        content={page.content as Record<string, unknown>}
      />
    </Suspense>
  );
}

Pages.displayName = 'Pages';
