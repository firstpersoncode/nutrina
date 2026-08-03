import { notFound } from 'next/navigation';
import { Suspense, memo } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { getFeatureBySlug } from '@/app/(customer-facing)/api/customer/features/server';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { buildEntityMetadata } from '@/app/(customer-facing)/lib/seo';
import { FEATURE_TEMPLATES } from '@/app/(customer-facing)/templates/features';
import { Metadata } from 'next';
import type { FormConfig } from '@/db/schema';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[]; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const page = await getFeatureBySlug(slug.join('/'));
  if (!page) return { title: 'Page' };
  const { languages, defaultLanguage, companyName } = await getSiteConfig();
  return buildEntityMetadata({
    path: `/f/${slug.join('/')}`,
    locale,
    defaultLocale: defaultLanguage,
    languages,
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description,
    keywords: page.metaTags,
    siteName: companyName,
  });
}

const Template = memo(function FeatureTemplate({
  template,
  content,
  params,
  searchParams,
  formConfig,
  slug,
}: {
  template: string;
  content: Record<string, unknown>;
  params: Promise<{ slug: string[]; locale: string }>;
  searchParams?: Promise<Record<string, string | undefined>>;
  formConfig?: FormConfig;
  slug?: string;
}) {
  const Comp = FEATURE_TEMPLATES[template];
  if (!Comp) return notFound();
  return (
    <Comp
      content={content}
      searchParams={searchParams}
      params={params}
      formConfig={formConfig}
      slug={slug}
    />
  );
});

export default async function FeatureTemplates({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[]; locale: string }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const feature = await getFeatureBySlug(slug.join('/'));
  if (!feature) notFound();

  return (
    <Suspense>
      <Template
        template={feature.template}
        content={feature.content as Record<string, unknown>}
        params={params}
        searchParams={searchParams}
        formConfig={feature.formConfig as FormConfig}
        slug={feature.slug ?? undefined}
      />
    </Suspense>
  );
}
