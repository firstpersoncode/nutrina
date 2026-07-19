import {
  listActivePromos,
  getActivePromoLabels,
} from '@/app/(customer-facing)/api/services/server.promos';
import { PromoCard } from '@/app/(customer-facing)/components/promo-card';
import { PromoTabs } from './promo-tabs';
import { Pager } from '@/app/(customer-facing)/components/pager';

export const metadata = { title: 'Promo' };

export default async function PromoList({
  searchParams,
}: {
  searchParams?: Record<string, string | undefined>;
}) {
  const sp = searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);

  const [result, labels] = await Promise.all([
    listActivePromos({ page, pageSize: 9, label: sp?.label }),
    getActivePromoLabels(),
  ]);

  return (
    <div>
      <div className='mb-6'>
        <PromoTabs labels={labels} />
      </div>

      {result.data.length === 0 ? (
        <p className='text-gray-500'>No promos found.</p>
      ) : (
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {result.data.map((p) => (
            <PromoCard key={p.id} promo={p} />
          ))}
        </div>
      )}
      <Pager
        basePath='/promo'
        searchParams={sp}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  );
}
