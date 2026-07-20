import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getProductByCode,
  listActiveProducts,
} from '@/app/(customer-facing)/api/services/server.products';
import { PRODUCT_TEMPLATES } from '@/app/(customer-facing)/templates/products';
import { memo, Suspense } from 'react';
import { ProductWithPromo } from '../api/repositories/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: code } = await params;
  const product = await getProductByCode(code);
  if (!product) return { title: 'Product' };
  return {
    title: product.metaTitle || product.title,
    description: product.metaDescription || product.description || undefined,
  };
}

export async function generateStaticParams() {
  const products = await listActiveProducts({ page: 1, pageSize: 1000 });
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

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: code } = await params;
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

ProductDetails.displayName = 'ProductDetails';
