import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import {
  getPromoByCode,
} from '@/app/(customer-facing)/api/customer/promos/server';
import { listActivePromos as listActivePromosRepo } from '@/app/(customer-facing)/api/customer/promos/repositories/promos';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { buildEntityMetadata } from '@/app/(customer-facing)/lib/seo';
import { PROMO_TEMPLATES } from '@/app/(customer-facing)/templates/promo';
import { memo, Suspense } from 'react';
import { PublicPromo } from '../lib/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}): Promise<Metadata> {
  const { id: code, locale } = await params;
  setRequestLocale(locale);
  const promo = await getPromoByCode(code);
  if (!promo) return { title: 'Promo' };
  const { languages, defaultLanguage, companyName } = await getSiteConfig();
  return buildEntityMetadata({
    path: `/promo/${code}`,
    locale,
    defaultLocale: defaultLanguage,
    languages,
    title: promo.metaTitle || promo.title,
    description: promo.metaDescription || promo.description,
    keywords: promo.metaTags,
    siteName: companyName,
  });
}

export async function generateStaticParams() {
  const promos = await listActivePromosRepo({
    page: 1,
    pageSize: 1000,
    locale: 'en',
    defaultLocale: 'en',
  });
  return (promos?.data ?? [])
    .filter((promo) => promo.code)
    .map((promo) => ({
      id: promo.code!,
    }));
}

const Template = memo(function PromoTemplate({
  template,
  promo,
  content,
}: {
  template: string;
  promo: PublicPromo;
  content: Record<string, unknown>;
}) {
  const Comp = PROMO_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp promo={promo} content={content} />;
});

export default async function PromoTemplates({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id: code, locale } = await params;
  setRequestLocale(locale);
  const promo = await getPromoByCode(code);
  if (!promo) notFound();

  return (
    <Suspense>
      <Template
        template={promo.template}
        promo={promo}
        content={promo.content as Record<string, unknown>}
      />
    </Suspense>
  );
}
