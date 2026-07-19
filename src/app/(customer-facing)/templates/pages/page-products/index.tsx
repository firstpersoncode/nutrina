import {
  ProductCard,
  type ProductCardData,
} from '@/app/(customer-facing)/components/product-card';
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

// Intro (copy + featured strip) for the products catalog page. The dynamic
// list/filters below it are business logic in the route, not CMS content.
export default function PageProductsTemplate({
  content,
  searchParams,
}: {
  content: Record<string, unknown>;
  searchParams?: Record<string, string | undefined>;
}) {
  const c = content as ProductsPageContent;
  const featured = c.featured?.items ?? [];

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
      <ProductList searchParams={searchParams} />
    </div>
  );
}
