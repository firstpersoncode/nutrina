import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicPromo } from '@/app/(customer-facing)/lib/catalog';
import { PROMO_TEMPLATES } from './templates';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: code } = await params;
  const p = await getPublicPromo(code);
  if (!p) return { title: 'Promo' };
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.description || undefined,
  };
}

export default async function PromoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: code } = await params;
  const promo = await getPublicPromo(code);
  if (!promo) notFound();

  const Renderer =
    PROMO_TEMPLATES[promo.template] ?? PROMO_TEMPLATES['promo-detail'];
  if (!Renderer) notFound();

  return (
    <Renderer
      promo={promo}
      content={promo.content as Record<string, unknown>}
    />
  );
}
