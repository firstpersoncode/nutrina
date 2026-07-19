import type { MetadataRoute } from 'next';
import { getAllPages } from './(customer-facing)/api/services/server.pages';
import { env } from './(customer-facing)/lib/env';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages();
  const pageSitemaps = pages.map((page) => ({
    url: `${env.appUrl()}${page.slug === 'home' ? '' : '/' + page.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 1,
  })) as MetadataRoute.Sitemap;

  return [...pageSitemaps];
}
