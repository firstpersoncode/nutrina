import { getCustomer } from '@/app/(customer-facing)/api/customer/customers/server';
import { CustomerInfoForm } from './components/customer-info-form';
import { memo } from 'react';
import { authenticateWithToken } from '@/app/(customer-facing)/api/customer/customers/(routes)/token/server';
import { redirect } from 'next/navigation';
import { verifyCustomerLink } from './lib/customer-link';

type CustomerContent = {
  tagLineExistingUser: string;
  tagLineNewUser: string;
  ctaLabel: string;
};

async function FeatureCustomerTemplate({
  content,
  params,
  searchParams,
}: {
  content: Record<string, unknown>;
  params: Promise<{ slug: string[] }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  const paths = await params;
  if (!paths.slug.length) return null;

  const c = content as CustomerContent;
  const sp = await searchParams;

  if (sp?.customer) {
    const link = await verifyCustomerLink(sp.customer);
    if (link?.leadToken) {
      authenticateWithToken(
        link.leadToken,
        `/f/${paths.slug.join('/')}`,
      );
    }
  }

  const customer = await getCustomer();
  const message = customer ? c.tagLineExistingUser : c.tagLineNewUser;

  return (
    <div className='mx-auto max-w-2xl px-4 py-8'>
      <h1 className='text-3xl font-semibold'>Your information</h1>
      <p className='mt-2 text-gray-600'>{message}</p>
      <div className='mt-6'>
        <CustomerInfoForm customer={customer} ctaLabel={c.ctaLabel} />
      </div>
    </div>
  );
}

export default memo(FeatureCustomerTemplate);
