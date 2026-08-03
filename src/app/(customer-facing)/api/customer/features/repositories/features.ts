import 'server-only';
import { cache } from '@/app/(customer-facing)/lib/cache';
import { cacheKeys, cacheTags, cacheTtl } from '@/app/(customer-facing)/lib/cacheKeys';
import { resolveRowLocale } from '@/app/(customer-facing)/lib/translate';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { features } from '@/db/schema';
import type { PublicFeature } from '@/app/(customer-facing)/lib/types';
import { resolveEntityRefs } from '@/app/(customer-facing)/api/customer/entity-refs/repositories/entity-refs';

export const getFeatureBySlug = cache(
  cacheKeys.feature.bySlug,
  cacheTtl.feature,
  async (slug: string, locale: string, defaultLocale: string): Promise<PublicFeature | null> => {
    const [row] = await db
      .select()
      .from(features)
      .where(
        and(
          eq(features.slug, slug),
          eq(features.status, 'published'),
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
    )) as PublicFeature['content'];
    return { ...resolved, content };
  },
  (args) => [cacheTags.features, cacheTags.feature(args[0])],
);
