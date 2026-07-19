import { redirect } from 'next/navigation';
import { getCustomer } from '@/app/(customer-facing)/api/services/server.customers';
import { CustomerInfoForm } from './components/customer-info-form';
import { memo } from 'react';
import { authenticateWithToken } from '@/app/(customer-facing)/api/services/server.auth';

type CustomerContent = {
  tagLineExistingUser: string;
  tagLineNewUser: string;
  ctaLabel: string;
}

async function PageCustomerTemplate({
  content,
  searchParams,
  pathname,
}: {
  content: Record<string, unknown>;
  searchParams?: Record<string, string | undefined>;
  pathname?: string;
}) {
  const c = content as CustomerContent;

  // Token-based auth: bounce through a Route Handler that can set the
  // `nutrina_customer` cookie (server components cannot), then redirect
  // back here without the token in the URL.
  if (searchParams?.token) {
    await authenticateWithToken(searchParams.token, pathname || '');
    return;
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

export default memo(PageCustomerTemplate)
