import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Suspense, memo } from 'react';
import { setRequestLocale } from 'next-intl/server';
import {
  getAllPages,
  getPageBySlug,
} from '@/app/(customer-facing)/api/customer/pages/server';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { buildEntityMetadata } from '@/app/(customer-facing)/lib/seo';
import { PAGE_TEMPLATES } from '@/app/(customer-facing)/templates/page';
import type { FormConfig } from '@/db/schema';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[]; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const page = await getPageBySlug(slug?.join('/') ?? 'home');
  if (!page) return { title: 'Page' };
  const { languages, defaultLanguage, companyName } = await getSiteConfig();
  return buildEntityMetadata({
    path: slug?.length ? `/${slug.join('/')}` : '/',
    locale,
    defaultLocale: defaultLanguage,
    languages,
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description,
    keywords: page.metaTags,
    siteName: companyName,
  });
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
  formConfig,
  slug,
}: {
  template: string;
  content: Record<string, unknown>;
  formConfig?: FormConfig;
  slug?: string;
}) {
  const Comp = PAGE_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp content={content} formConfig={formConfig} slug={slug} />;
});

// NOTE: This server component does NOT read `searchParams` — that would force
// the entire [...slug] route dynamic (no-store). Templates that need query
// params read them client-side via useSearchParams() in their own client
// components, wrapped in <Suspense> to satisfy static generation.
export default async function PageTemplates({
  params,
}: {
  params: Promise<{ slug?: string[]; locale: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const page = await getPageBySlug(slug?.join('/') ?? 'home');
  if (!page) notFound();

  return (
    <Suspense>
      <Template
        template={page.template}
        content={page.content as Record<string, unknown>}
        formConfig={page.formConfig as FormConfig}
        slug={page.slug ?? undefined}
      />
    </Suspense>
  );
}
