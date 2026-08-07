import { Link } from '@/app/(customer-facing)/i18n/navigation';
import Image from 'next/image';
import type { PublicPromo } from '@/app/(customer-facing)/lib/types';
import { getProductsForPromo } from '@/app/(customer-facing)/api/customer/promos/server';
import { idr } from '@/app/(customer-facing)/lib/format';
import { PromoDynamicForm } from './components/promo-dynamic-form';

type PromoDetailContent = {
  pitch?: string;
  steps?: { text?: string }[];
  terms?: { text?: string }[];
};

export default async function PromoDetailTemplate({
  promo,
  content,
}: {
  promo: PublicPromo;
  content: Record<string, unknown>;
}) {
  const eligible = await getProductsForPromo(promo.id);
  const single = eligible.length === 1 ? eligible[0] : null;
  const ctaHref = single
    ? `/products/${single.code ?? single.id}`
    : `/products?promo=${encodeURIComponent(promo.code)}`;
  const ctaLabel = single
    ? `See ${single.title}`
    : eligible.length === 0
      ? 'See products'
      : 'See eligible products';

  const c = (content ?? {}) as PromoDetailContent;
  const steps = Array.isArray(c.steps) ? c.steps : [];
  const terms = Array.isArray(c.terms) ? c.terms : [];

  const discountText = promo.discountPercent
    ? `${promo.discountPercent}% off`
    : promo.discountAmount
      ? `${idr(promo.discountAmount)} off`
      : null;

  return (
    <div className='mx-auto max-w-3xl px-4 py-8'>
      {promo.pictures[0] && (
        <div className='relative mb-6 h-64 overflow-hidden rounded-xl bg-gray-100'>
          <Image
            src={promo.pictures[0]}
            alt={promo.title}
            fill
            className='object-cover'
            sizes='100vw'
            priority
          />
        </div>
      )}

      <div className='flex items-center gap-3'>
        <span className='rounded bg-brand px-2 py-1 font-mono text-sm text-white'>
          {promo.code}
        </span>
        <h1 className='text-3xl font-semibold'>{promo.title}</h1>
      </div>

      {discountText && (
        <div className='mt-3 inline-block rounded-md bg-brand/10 px-3 py-1 text-lg font-semibold text-brand-dark'>
          {discountText}
        </div>
      )}

      {promo.description && (
        <p className='mt-4 text-gray-600'>{promo.description}</p>
      )}
      {c.pitch && <p className='mt-3 text-gray-600'>{c.pitch}</p>}

      {steps.length > 0 && (
        <section className='mt-8'>
          <h2 className='font-semibold'>How it works</h2>
          <ol className='mt-3 space-y-2'>
            {steps.map((s, i) =>
              s.text ? (
                <li
                  key={i}
                  className='flex items-start gap-3 text-sm text-gray-700'
                >
                  <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand-dark'>
                    {i + 1}
                  </span>
                  {s.text}
                </li>
              ) : null,
            )}
          </ol>
        </section>
      )}

      <div className='mt-8'>
        <Link
          href={ctaHref}
          className='rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark'
        >
          {ctaLabel}
        </Link>
      </div>

      {terms.length > 0 && (
        <section className='mt-10 rounded-2xl border bg-gray-50 p-5'>
          <h2 className='text-sm font-semibold text-gray-500'>Terms</h2>
          <ul className='mt-2 list-disc space-y-1 pl-5 text-xs text-gray-500'>
            {terms.map((t, i) => (t.text ? <li key={i}>{t.text}</li> : null))}
          </ul>
        </section>
      )}

      <PromoDynamicForm formConfig={promo.formConfig} slug={promo.code} />
    </div>
  );
}
