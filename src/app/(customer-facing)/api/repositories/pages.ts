import 'server-only';
import { cache } from '@/app/(customer-facing)/lib/cache';
import { cacheKeys, cacheTags, cacheTtl } from '@/app/(customer-facing)/lib/cacheKeys';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import type { PublicPage } from './types';
import { resolveEntityRefs } from './entity-refs';

export const getAllPublicPages = cache(
  cacheKeys.page.all,
  cacheTtl.page,
  async (): Promise<Partial<PublicPage>[]> => {
    const rows = await db
      .select({ slug: pages.slug })
      .from(pages)
      .where(
        and(
          eq(pages.status, 'published'),
          eq(pages.isPrivate, false),
        ),
      );

    return rows;
  },
  [cacheTags.pages],
);

export const getPublicPageBySlug = cache(
  cacheKeys.page.bySlug,
  cacheTtl.page,
  async (slug: string): Promise<PublicPage | null> => {
    const [row] = await db
      .select()
      .from(pages)
      .where(
        and(
          eq(pages.slug, slug),
          eq(pages.status, 'published'),
          eq(pages.isPrivate, false),
        ),
      )
      .limit(1);
    if (!row) return null;
    const content = (await resolveEntityRefs(
      row.content,
    )) as PublicPage['content'];
    return { ...row, content };
  },
  (args) => [cacheTags.pages, cacheTags.page(args[0])],
);
