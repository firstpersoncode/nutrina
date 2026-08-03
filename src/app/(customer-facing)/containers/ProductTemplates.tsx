import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import {
  getProductByCode,
} from '@/app/(customer-facing)/api/customer/products/server';
import { listActiveProducts as listActiveProductsRepo } from '@/app/(customer-facing)/api/customer/products/repositories/products';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { buildEntityMetadata } from '@/app/(customer-facing)/lib/seo';
import { PRODUCT_TEMPLATES } from '@/app/(customer-facing)/templates/products';
import { memo, Suspense } from 'react';
import { ProductWithPromo } from '../lib/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}): Promise<Metadata> {
  const { id: code, locale } = await params;
  setRequestLocale(locale);
  const product = await getProductByCode(code);
  if (!product) return { title: 'Product' };
  const { languages, defaultLanguage, companyName } = await getSiteConfig();
  return buildEntityMetadata({
    path: `/products/${code}`,
    locale,
    defaultLocale: defaultLanguage,
    languages,
    title: product.metaTitle || product.title,
    description: product.metaDescription || product.description,
    keywords: product.metaTags,
    siteName: companyName,
  });
}

export async function generateStaticParams() {
  // generateStaticParams runs at build time without a request scope, so
  // call the repo directly with a neutral locale (no-op resolution) — we
  // only need the product codes, not translated content.
  const products = await listActiveProductsRepo({
    page: 1,
    pageSize: 1000,
    locale: 'en',
    defaultLocale: 'en',
  });
  return (products?.data ?? [])
    .filter((product) => product.code)
    .map((product) => ({
      id: product.code!,
    }));
}

const Template = memo(function ProductTemplate({
  template,
  product,
  content,
}: {
  template: string;
  product: ProductWithPromo;
  content: Record<string, unknown>;
}) {
  const Comp = PRODUCT_TEMPLATES[template];
  if (!Comp) return notFound();
  return <Comp product={product} content={content} />;
});

export default async function ProductTemplates({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id: code, locale } = await params;
  setRequestLocale(locale);
  const product = await getProductByCode(code);
  if (!product) notFound();

  return (
    <Suspense>
      <Template
        template={product.template}
        product={product}
        content={product.content as Record<string, unknown>}
      />
    </Suspense>
  );
}
