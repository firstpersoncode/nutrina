import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getPromoByCode,
  listActivePromos,
} from '@/app/(customer-facing)/api/services/server.promos';
import { PROMO_TEMPLATES } from '@/app/(customer-facing)/templates/promo';
import { memo, Suspense } from 'react';
import { PublicPromo } from '../api/repositories/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id: code } = await params;
  const promo = await getPromoByCode(code);
  if (!promo) return { title: 'Promo' };
  return {
    title: promo.metaTitle || promo.title,
    description: promo.metaDescription || promo.description || undefined,
  };
}

export async function generateStaticParams() {
  const promos = await listActivePromos({ page: 1, pageSize: 1000 });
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
  params: Promise<{ id: string }>;
}) {
  const { id: code } = await params;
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

PromoTemplates.displayName = 'PromoTemplates';
