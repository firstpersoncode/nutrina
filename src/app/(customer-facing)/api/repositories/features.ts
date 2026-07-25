import 'server-only';
import { cache } from '@/app/(customer-facing)/lib/cache';
import { cacheKeys, cacheTags, cacheTtl } from '@/app/(customer-facing)/lib/cacheKeys';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { features } from '@/db/schema';
import type { PublicFeature } from './types';
import { resolveEntityRefs } from './entity-refs';

export const getFeatureBySlug = cache(
  cacheKeys.feature.bySlug,
  cacheTtl.feature,
  async (slug: string): Promise<PublicFeature | null> => {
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
    const content = (await resolveEntityRefs(
      row.content,
    )) as PublicFeature['content'];
    return { ...row, content };
  },
  (args) => [cacheTags.features, cacheTags.feature(args[0])],
);
