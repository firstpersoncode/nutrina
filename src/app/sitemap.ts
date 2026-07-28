import type { MetadataRoute } from 'next';
import { getAllPages } from './(customer-facing)/api/services/server.pages';
import { listActiveProducts } from './(customer-facing)/api/repositories/products';
import { listPublishedBlogs } from './(customer-facing)/api/repositories/blogs';
import { listActivePromos } from './(customer-facing)/api/repositories/promos';
import { getSiteConfig } from './(customer-facing)/api/services/server.site-config';
import { absoluteUrlForLocale, localeAlternates } from './(customer-facing)/lib/seo';

type Entry = {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [siteConfig, pages, products, blogs, promos] = await Promise.all([
    getSiteConfig(),
    getAllPages(),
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

  return entries.flatMap(({ path, priority, changeFrequency }) =>
    languages.map((locale) => ({
      url: absoluteUrlForLocale(path, locale, defaultLanguage),
      changeFrequency,
      priority,
      alternates: { languages: localeAlternates(path, languages, defaultLanguage) },
    })),
  );
}
