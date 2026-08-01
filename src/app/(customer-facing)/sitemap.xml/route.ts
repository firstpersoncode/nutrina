import { getAllPublicPages } from '@/app/(customer-facing)/api/customer/pages/repositories/pages';
import { listActiveProducts } from '@/app/(customer-facing)/api/customer/products/repositories/products';
import { listPublishedBlogs } from '@/app/(customer-facing)/api/customer/blogs/repositories/blogs';
import { listActivePromos } from '@/app/(customer-facing)/api/customer/promos/repositories/promos';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/repositories/site-config';
import { absoluteUrlForLocale, localeAlternates } from '@/app/(customer-facing)/lib/seo';

type Entry = {
  path: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly';
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const [siteConfig, pages, products, blogs, promos] = await Promise.all([
    getSiteConfig(),
    getAllPublicPages(),
    listActiveProducts({ page: 1, pageSize: 1000, locale: 'en', defaultLocale: 'en' }),
    listPublishedBlogs({ page: 1, pageSize: 1000, locale: 'en', defaultLocale: 'en' }),
    listActivePromos({ page: 1, pageSize: 1000, locale: 'en', defaultLocale: 'en' }),
  ]);
  const { languages, defaultLanguage } = siteConfig;

  const entries: Entry[] = [
    ...pages
      .filter((page) => page.slug)
      .map((page) => ({
        path: page.slug === 'home' ? '/' : `/${page.slug}`,
        priority: page.slug === 'home' ? 1 : 0.7,
        changeFrequency: 'weekly' as const,
      })),
    ...(products?.data ?? [])
      .filter((product) => product.code)
      .map((product) => ({
        path: `/products/${product.code}`,
        priority: 0.8,
        changeFrequency: 'weekly' as const,
      })),
    ...(blogs?.data ?? [])
      .filter((blog) => blog.slug && !blog.slug.includes('/'))
      .map((blog) => ({
        path: `/blog/${blog.slug}`,
        priority: 0.6,
        changeFrequency: 'monthly' as const,
      })),
    ...(promos?.data ?? [])
      .filter((promo) => promo.code)
      .map((promo) => ({
        path: `/promo/${promo.code}`,
        priority: 0.7,
        changeFrequency: 'weekly' as const,
      })),
  ];

  const urls = entries.flatMap(({ path, priority, changeFrequency }) =>
    languages.map((locale) => {
      const loc = absoluteUrlForLocale(path, locale, defaultLanguage);
      const alternates = localeAlternates(path, languages, defaultLanguage);
      const alternateLinks = Object.entries(alternates)
        .map(
          ([hreflang, href]) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}"/>`,
        )
        .join('\n');

      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <changefreq>${changeFrequency}</changefreq>`,
        `    <priority>${priority}</priority>`,
        alternateLinks,
        '  </url>',
      ].join('\n');
    }),
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
