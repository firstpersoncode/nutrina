import Link from 'next/link';
import { getProductByCode } from '@/app/(customer-facing)/api/services/server.products';
import { activePromoOf } from '@/app/(customer-facing)/lib/promo';
import { applyDiscount } from '@/app/(customer-facing)/lib/order-pricing';
import { idr } from '@/app/(customer-facing)/lib/format';
import { OrderForm } from './components/order-form';
import { verifyOrderLink } from './lib/order-link';
import { getCustomer, getCustomerById } from '@/app/(customer-facing)/api/services/server.customers';
import { memo } from 'react';
import { authenticateWithToken } from '@/app/(customer-facing)/api/services/server.auth';

type OrderContent = {
  title: string;
  tagline: string;
  ctaLabel: string;
};

async function PageOrderTemplate({
  content,
  searchParams,
  pathname,
}: {
  content: Record<string, unknown>;
  searchParams?: Record<string, string | undefined>;
  pathname?: string;
}) {
  const c = content as OrderContent;
  const sp = searchParams;
  const order = sp?.order;

  if (!order) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>No order specified.</p>
        <Link
          href='/products'
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  if (sp?.token) {
    const params = new URLSearchParams({
      order: encodeURIComponent(order),
    });
    await authenticateWithToken(sp.token, `${pathname}?${params.toString()}`);
    return;
  }

  const link = await verifyOrderLink(order!);
  if (!link) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>Invalid or expired order link.</p>
        <Link
          href='/products'
          className='mt-4 inline-block text-brand-dark hover:underline'
        >
          Browse products
        </Link>
      </div>
    );
  }

  const productCode = link?.productId;

  if (!productCode) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <p className='text-gray-600'>No product selected.</p>
        <Link
          href='/products'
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
      <div className='mx-auto max-w-2xl px-4 py-12 text-center text-gray-600'>
        Product not found.
      </div>
    );
  }

  const customer = await getCustomer();

  if (!customer) {
    return (
      <div className='mx-auto max-w-2xl px-4 py-12 text-center'>
        <h1 className='text-2xl font-semibold'>Almost there</h1>
        <p className='mt-2 text-gray-600'>
          Save your delivery info before ordering.
        </p>
        <Link
          href={`/customer?redirect=${encodeURIComponent(`/order?product=${productCode}`)}`}
          className='mt-4 inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark'
        >
          Enter my info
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
        <OrderForm productId={product.id} ctaLabel={c.ctaLabel} />
      </div>
    </div>
  );
}

export default memo(PageOrderTemplate);
