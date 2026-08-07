import { Link } from '@/app/(customer-facing)/i18n/navigation';
import Image from 'next/image';
import type { ProductWithPromo } from '@/app/(customer-facing)/lib/types';
import { activePromoOf } from '@/app/(customer-facing)/lib/promo';
import { getRelatedProducts } from '@/app/(customer-facing)/api/customer/products/server';
import { applyDiscount } from '@/app/(customer-facing)/lib/order-pricing';
import { ProductCard } from '@/app/(customer-facing)/components/product-card';
import { idr } from '@/app/(customer-facing)/lib/format';
import { env } from '@/app/(customer-facing)/lib/env';
import { adminWaLink } from '@/app/(customer-facing)/lib/whatsapp';
import { orderInquiryMessage } from './lib/whatsapp';
import { getAdminConfig } from '@/app/(customer-facing)/api/customer/admin-config/server';
import { ProductDynamicForm } from './components/product-dynamic-form';

type ProductDetailContent = {
  highlights?: { text?: string }[];
  ingredients?: string;
  nutrition?: { label?: string; value?: string }[];
  note?: string;
  promoPath: string;
  orderPath: string;
  productsPath: string;
};

export default async function ProductDetailTemplate({
  product,
  content,
}: {
  product: ProductWithPromo;
  content: Record<string, unknown>;
}) {
  const c = (content ?? {}) as ProductDetailContent;
  const { promoPath, orderPath, productsPath } = c;

  if (!promoPath || !orderPath || !productsPath) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>Required parameters not found.</p>
        <Link
          href='/'
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Back to home
        </Link>
      </div>
    );
  }

  const highlights = Array.isArray(c.highlights) ? c.highlights : [];
  const nutrition = Array.isArray(c.nutrition) ? c.nutrition : [];
  const promo = activePromoOf(product);
  const discounted = promo
    ? applyDiscount(product.price, promo)
    : product.price;

  const ids = product.relatedProducts ?? [];
  const related = await getRelatedProducts(ids);

  const productUrl = `${env.appUrl()}${productsPath}/${product.code ?? product.id}`;

  const { contactWhatsapp } = await getAdminConfig();

  const waHref = adminWaLink(
    contactWhatsapp ?? "",
    orderInquiryMessage(product, productUrl),
  );

  return (
    <div className='mx-auto max-w-5xl px-4 py-8'>
      <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
        <div className='relative aspect-square overflow-hidden rounded-lg bg-gray-100'>
          {product.pictures[0] ? (
            <Image
              src={product.pictures[0]}
              alt={product.title}
              fill
              className='object-cover'
              sizes='(max-width:768px) 100vw, 50vw'
              priority
            />
          ) : (
            <div className='flex h-full items-center justify-center text-gray-300'>
              No image
            </div>
          )}
        </div>

        <div>
          <h1 className='text-3xl font-semibold'>{product.title}</h1>
          <div className='mt-1 space-x-2 text-xs text-gray-400'>
            {product.code && <span>Code: {product.code}</span>}
            {product.sku && <span>SKU: {product.sku}</span>}
          </div>
          {promo ? (
            <div className='mt-2 flex items-baseline gap-2'>
              <span className='text-2xl text-brand-dark'>
                {idr(discounted)}
              </span>
              <span className='text-lg text-gray-400 line-through'>
                {idr(product.price)}
              </span>
            </div>
          ) : (
            <div className='mt-2 text-2xl text-brand-dark'>
              {idr(product.price)}
            </div>
          )}

          {product.labels.length > 0 && (
            <div className='mt-3 flex flex-wrap gap-2'>
              {product.labels.map((l) => (
                <span
                  key={l}
                  className='rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600'
                >
                  {l}
                </span>
              ))}
            </div>
          )}

          {product.description && (
            <p className='mt-4 text-gray-600'>{product.description}</p>
          )}

          {highlights.length > 0 && (
            <ul className='mt-4 space-y-1.5'>
              {highlights.map((h, i) =>
                h.text ? (
                  <li
                    key={i}
                    className='flex items-start gap-2 text-sm text-gray-700'
                  >
                    <span className='mt-0.5 text-brand-dark'>✓</span>
                    {h.text}
                  </li>
                ) : null,
              )}
            </ul>
          )}

          {promo && (
            <div className='mt-6 rounded-lg border bg-brand/5 p-4 text-sm'>
              <div className='mb-1 font-semibold'>Promo applied</div>
              <Link
                href={`${promoPath}/${promo.code}`}
                className='text-brand-dark hover:underline'
              >
                <span className='font-mono'>{promo.code}</span> — {promo.title}
                {promo.discountPercent
                  ? ` (−${promo.discountPercent}%)`
                  : promo.discountAmount
                    ? ` (−${idr(promo.discountAmount)})`
                    : ''}
              </Link>
            </div>
          )}

          <div className='mt-6'>
            {waHref && (
              <a
                href={waHref}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark'
              >
                Asks
              </a>
            )}
            <Link
              href={`${orderPath}?code=${product.code}`}
              className='text-brand-dark hover:underline'
            >
              Order
            </Link>
          </div>
        </div>
      </div>

      {(c.ingredients || nutrition.length > 0) && (
        <section className='mt-12 grid grid-cols-1 gap-6 md:grid-cols-2'>
          {c.ingredients && (
            <div className='rounded-2xl border bg-white p-6'>
              <h2 className='font-semibold'>Ingredients</h2>
              <p className='mt-2 whitespace-pre-line text-sm text-gray-600'>
                {c.ingredients}
              </p>
            </div>
          )}
          {nutrition.length > 0 && (
            <div className='rounded-2xl border bg-white p-6'>
              <h2 className='font-semibold'>Nutrition</h2>
              <dl className='mt-2 space-y-1.5'>
                {nutrition.map((n, i) => (
                  <div
                    key={i}
                    className='flex items-baseline justify-between text-sm'
                  >
                    <dt className='text-gray-500'>{n.label}</dt>
                    <dd className='font-medium'>{n.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>
      )}

      {c.note && (
        <p className='mt-6 text-center text-sm text-gray-500'>{c.note}</p>
      )}

      {related.length > 0 && (
        <section className='mt-12'>
          <h2 className='mb-4 text-2xl font-semibold'>Related products</h2>
          <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {product.code && (
        <ProductDynamicForm formConfig={product.formConfig} slug={product.code} />
      )}
    </div>
  );
}
