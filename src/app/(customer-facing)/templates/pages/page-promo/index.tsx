import {
  PromoCard,
  type PromoCardData,
} from '@/app/(customer-facing)/components/promo-card';
import PromoList from './components/promo-list';

type PromoPageContent = {
  title?: string;
  tagline?: string;
  featuredTitle?: string;
  featured?: { codes?: string[]; items?: PromoCardData[] };
};

export const DEFAULT_PROMO_CONTENT: Record<string, unknown> = {
  title: 'Promos',
  tagline: 'Current deals — applied automatically at checkout.',
};

// Intro (copy + featured strip) for the promo catalog page. The dynamic list
// below it is business logic in the route, not CMS content.
export default function PagePromoTemplate({
  content,
  searchParams,
}: {
  content: Record<string, unknown>;
  searchParams?: Record<string, string | undefined>;
}) {
  const c = content as PromoPageContent;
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
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {featured.map((p) => (
                <PromoCard key={p.id} promo={p} />
              ))}
            </div>
          </section>
        )}
      </header>
      <PromoList searchParams={searchParams} />
    </div>
  );
}
