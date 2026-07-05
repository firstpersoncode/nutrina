import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicProduct } from '@/app/(customer-facing)/lib/catalog';
import { PRODUCT_TEMPLATES } from './templates';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: code } = await params;
  const p = await getPublicProduct(code);
  if (!p) return { title: 'Product' };
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.description || undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: code } = await params;
  const product = await getPublicProduct(code);
  if (!product) notFound();

  const Renderer =
    PRODUCT_TEMPLATES[product.template] ?? PRODUCT_TEMPLATES['product-detail'];
  if (!Renderer) notFound();

  return (
    <Renderer
      product={product}
      content={product.content as Record<string, unknown>}
    />
  );
}
