import 'server-only';
import { withCache } from '@/app/(customer-facing)/lib/cache';
import { and, eq, notInArray } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import type { PublicPage } from './types';
import { resolveEntityRefs } from './entity-refs';

export const getAllPublicPages = withCache(
  'catalog:pages',
  async (): Promise<Partial<PublicPage>[]> => {
    const rows = await db
      .select({ slug: pages.slug })
      .from(pages)
      .where(and(eq(pages.status, 'published'), notInArray(pages.template, ['page-order', 'page-invoice', 'page-customer'])));

    return rows;
  },
);

export const getPublicPageBySlug = withCache(
  'catalog:page-by-slug',
  async (slug: string): Promise<PublicPage | null> => {
    const [row] = await db
      .select()
      .from(pages)
      .where(and(eq(pages.slug, slug), eq(pages.status, 'published')))
      .limit(1);
    if (!row) return null;
    const content = (await resolveEntityRefs(
      row.content,
    )) as PublicPage['content'];
    return { ...row, content };
  },
);
