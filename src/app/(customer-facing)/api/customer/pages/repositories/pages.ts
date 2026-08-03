import 'server-only';
import { cache } from '@/app/(customer-facing)/lib/cache';
import { cacheKeys, cacheTags, cacheTtl } from '@/app/(customer-facing)/lib/cacheKeys';
import { resolveRowLocale } from '@/app/(customer-facing)/lib/translate';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { pages } from '@/db/schema';
import type { PublicPage } from '@/app/(customer-facing)/lib/types';
import { resolveEntityRefs } from '@/app/(customer-facing)/api/customer/entity-refs/repositories/entity-refs';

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

export const getPublishedPageBySlug = cache(
  cacheKeys.page.bySlug,
  cacheTtl.page,
  async (slug: string, locale: string, defaultLocale: string): Promise<PublicPage | null> => {
    const [row] = await db
      .select()
      .from(pages)
      .where(
        and(
          eq(pages.slug, slug),
          eq(pages.status, 'published'),
        ),
      )
      .limit(1);
    if (!row) return null;
    const resolved = resolveRowLocale(
      row as unknown as Record<string, unknown>,
      locale,
      defaultLocale,
    ) as typeof row;
    const content = (await resolveEntityRefs(
      resolved.content,
      locale,
      defaultLocale,
    )) as PublicPage['content'];
    return { ...resolved, content };
  },
  (args) => [cacheTags.pages, cacheTags.page(args[0])],
);
