import {
  listActiveProducts,
  getActiveProductLabels,
} from '@/app/(customer-facing)/api/services/server.products';
import { ProductCard } from '@/app/(customer-facing)/components/product-card';
import { ProductFilters, type FilterChip } from './product-filters';
import { Pager } from '@/app/(customer-facing)/components/pager';


export default async function ProductList({
  searchParams,
}: {
  searchParams?: Record<string, string | undefined>;
}) {
  const sp = searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);
  const labels = (sp?.labels ?? '').split(',').filter(Boolean);

  const [result, allLabels] = await Promise.all([
    listActiveProducts({
      page,
      pageSize: 12,
      labels,
      promoCode: sp?.promo,
      q: sp?.q,
    }),
    getActiveProductLabels(),
  ]);

  // Filter chips come from the products' own labels.
  const chips: FilterChip[] = allLabels.map((l) => ({
    label: l,
    type: 'label' as const,
    value: l,
  }));

  return (
    <div>
      {sp?.promo && (
        <div className='mb-4 rounded-md bg-brand/10 px-4 py-2 text-sm text-brand-dark'>
          Showing products for promo code <strong>{sp.promo}</strong>
        </div>
      )}
      <div className='grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]'>
        <aside>
          <ProductFilters chips={chips} />
        </aside>
        <div>
          {result.data.length === 0 ? (
            <p className='text-gray-500'>No products found.</p>
          ) : (
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-3'>
              {result.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <Pager
            basePath='/products'
            searchParams={sp}
            page={result.page}
            totalPages={result.totalPages}
          />
        </div>
      </div>
    </div>
  );
}
