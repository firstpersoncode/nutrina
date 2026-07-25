import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getFeatureBySlug } from '@/app/(customer-facing)/api/services/server.features';
import { FEATURE_TEMPLATES } from '@/app/(customer-facing)/templates/features';
import { memo } from 'react';
import { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getFeatureBySlug(slug.join('/'));
  if (!page) return { title: 'Page' };
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description || undefined,
  };
}

const Template = memo(function FeatureTemplate({
  template,
  content,
  params,
  searchParams,
}: {
  template: string;
  content: Record<string, unknown>;
  params: Promise<{ slug: string[] }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  const Comp = FEATURE_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp content={content} searchParams={searchParams} params={params} />;
});

export default async function FeatureTemplates({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  const { slug } = await params;
  const feature = await getFeatureBySlug(slug.join('/'));
  if (!feature) notFound();

  return (
    <Suspense>
      <Template
        template={feature.template}
        content={feature.content as Record<string, unknown>}
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
