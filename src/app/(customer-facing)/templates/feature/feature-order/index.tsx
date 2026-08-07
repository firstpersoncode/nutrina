import { Link } from '@/app/(customer-facing)/i18n/navigation';
import { getProductByCode } from '@/app/(customer-facing)/api/customer/products/server';
import { activePromoOf } from '@/app/(customer-facing)/lib/promo';
import { applyDiscount } from '@/app/(customer-facing)/lib/order-pricing';
import { idr } from '@/app/(customer-facing)/lib/format';
import { OrderForm } from './components/order-form';
import { signOrderLink, verifyOrderLink } from './lib/order-link';
import { memo } from 'react';
import { getCustomer } from '@/app/(customer-facing)/api/customer/customers/server';
import { redirect } from 'next/navigation';
import { OrderDynamicForm } from './components/order-dynamic-form';
import type { FormConfig } from '@/db/schema';

type OrderContent = {
  title: string;
  tagline: string;
  ctaLabel: string;
  productsPath: string;
  authPath: string;
  invoicePath: string;
};

async function FeatureOrderTemplate({
  content,
  params,
  searchParams,
  formConfig,
  slug,
}: {
  content: Record<string, unknown>;
  params: Promise<{ slug: string[] }>;
  searchParams?: Promise<Record<string, string | undefined>>;
  formConfig?: FormConfig;
  slug?: string;
}) {
  const paths = await params;
  if (!paths.slug.length) return null;

  const c = content as OrderContent;
  const { authPath, invoicePath, productsPath } = c;
  if (!authPath || !invoicePath || !productsPath) {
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
  const sp = await searchParams;

  if (sp?.code) {
    const productCode = sp.code;

    const product = await getProductByCode(productCode);
    if (!product)
      return (
        <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
          <p className='text-gray-600'>Invalid or expired order link.</p>
          <Link
            href={productsPath}
            className='mt-4 inline-block text-brand-dark hover:underline'
          >
            Browse products
          </Link>
        </div>
      );

    const orderLink = await signOrderLink(product.code!);
    const search = new URLSearchParams({
      order: encodeURIComponent(orderLink),
    });

    const orderPath = `/f/${paths.slug.join('/')}?${search.toString()}`;
    redirect(orderPath);
  }

  const order = sp?.order;

  if (!order) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>No order specified.</p>
        <Link
          href={productsPath}
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  const link = await verifyOrderLink(order!);
  if (!link) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>Invalid or expired order link.</p>
        <Link
          href={productsPath}
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  const search = new URLSearchParams({
    order: encodeURIComponent(order),
  });

  const orderPath = `/f/${paths.slug.join('/')}?${search.toString()}`;

  const customer = await getCustomer();
  if (!customer) {
    redirect(`${authPath}?redirect=${encodeURI(orderPath)}`);
  }

  const productCode = link.productId;

  if (!productCode) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>No product selected.</p>
        <Link
          href={productsPath}
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  const product = await getProductByCode(productCode);
  if (!product) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>Product not found.</p>
        <Link
          href={productsPath}
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  const autoPromo = activePromoOf(product);

  return (
    <div className='mx-auto max-w-2xl px-4 py-8'>
      <h1 className='text-3xl font-semibold'>{c.title}</h1>
      {c.tagline && <p className='mt-2 text-gray-600'>{c.tagline}</p>}

      <div className='mt-6 space-y-2 rounded-lg border bg-white p-4'>
        <div className='flex items-center justify-between'>
          <span className='font-medium'>{product.title}</span>
          <span
            className={autoPromo ? 'text-gray-400 line-through' : undefined}
          >
            {idr(product.price)}
          </span>
        </div>
        {autoPromo && (
          <>
            <div className='flex items-center justify-between text-sm text-brand-dark'>
              <span>
                Promo <span className='font-mono'>{autoPromo.code}</span>
                {autoPromo.discountPercent
                  ? ` (−${autoPromo.discountPercent}%)`
                  : autoPromo.discountAmount
                    ? ` (−${idr(autoPromo.discountAmount)})`
                    : ''}
              </span>
              <span>
                −{idr(product.price - applyDiscount(product.price, autoPromo))}
              </span>
            </div>
            <div className='flex items-center justify-between border-t pt-2 font-semibold'>
              <span>Total per delivery</span>
              <span className='text-brand-dark'>
                {idr(applyDiscount(product.price, autoPromo))}
              </span>
            </div>
          </>
        )}
      </div>

      <div className='mt-6'>
        <OrderForm
          productId={product.id}
          ctaLabel={c.ctaLabel}
          invoicePath={invoicePath}
        />
      </div>

      {slug && <OrderDynamicForm formConfig={formConfig} slug={slug} />}
    </div>
  );
}

export default memo(FeatureOrderTemplate);
