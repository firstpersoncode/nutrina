import {
  ProductCard,
  type ProductCardData,
} from '@/app/(customer-facing)/components/product-card';
import {
  listActiveProducts,
  getActiveProductLabels,
} from '@/app/(customer-facing)/api/customer/products/server';
import type { ProductsResponse } from '@/app/(customer-facing)/api/customer/products/(routes)/client';
import ProductList from './components/product-list';

type ProductsPageContent = {
  title?: string;
  tagline?: string;
  featuredTitle?: string;
  featured?: { codes?: string[]; items?: ProductCardData[] };
};

export const DEFAULT_PRODUCTS_CONTENT: Record<string, unknown> = {
  title: 'Products',
  tagline: 'Balanced meals, ready when you are.',
};

// Server component — fetches page-1 data at build/request time for SEO and
// passes it as initialData to the client list. The route stays static (no
// searchParams read here); the client component handles pagination via
// useSearchParams() + React Query.
export default async function PageProductsTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const c = content as ProductsPageContent;
  const featured = c.featured?.items ?? [];

  const [initialResult, initialLabels] = await Promise.all([
    listActiveProducts({ page: 1, pageSize: 12 }),
    getActiveProductLabels(),
  ]);

  const initialData: ProductsResponse = {
    ...initialResult,
    allLabels: initialLabels,
  };

  return (
    <div className='mx-auto max-w-6xl px-4 py-8'>
      <header className='mb-8'>
        {c.title && (
          <h1 className='text-3xl font-bold tracking-tight'>{c.title}</h1>
        )}
        {c.tagline && <p className='mt-2 text-gray-600'>{c.tagline}</p>}

        {featured.length > 0 && (
          <section className='mt-8'>
            {c.featuredTitle && (
              <h2 className='mb-4 text-lg font-semibold'>{c.featuredTitle}</h2>
            )}
            <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </header>
      <ProductList initialData={initialData} />
    </div>
  );
}
