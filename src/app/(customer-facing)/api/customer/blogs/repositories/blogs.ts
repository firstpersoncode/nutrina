import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { resolveRowLocale, resolveRowsLocale } from "@/app/(customer-facing)/lib/translate";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import type { PublicBlog } from "@/app/(customer-facing)/lib/types";
import { resolveEntityRefs } from "@/app/(customer-facing)/api/customer/entity-refs/repositories/entity-refs";

export const getPublicBlogBySlug = cache(
  cacheKeys.blog.bySlug,
  cacheTtl.blog,
  async (slug: string, locale: string, defaultLocale: string): Promise<PublicBlog | null> => {
    const [row] = await db
      .select()
      .from(blogs)
      .where(and(eq(blogs.slug, slug), eq(blogs.status, "published")))
      .limit(1);
    if (!row) return null;
    const resolved = resolveRowLocale(
      row as unknown as Record<string, unknown>,
      locale,
      defaultLocale,
    ) as typeof row;
    const content = (await resolveEntityRefs(resolved.content, locale, defaultLocale)) as PublicBlog["content"];
    return { ...resolved, content };
  },
  (args) => [cacheTags.blogs, cacheTags.blog(args[0])],
);

export const listPublishedBlogs = cache(
  cacheKeys.blog.list,
  cacheTtl.blog,
  async (input: { page: number; pageSize: number; locale: string; defaultLocale: string }): Promise<Paginated<PublicBlog>> => {
    const where = and(eq(blogs.status, "published"), isNotNull(blogs.publishedAt));
    const rows = await db
      .select()
      .from(blogs)
      .where(where)
      .orderBy(desc(blogs.publishedAt))
      .limit(input.pageSize)
      .offset((input.page - 1) * input.pageSize);
    const [{ value: total }] = await db
      .select({ value: sql<number>`count(*)::int` })
      .from(blogs)
      .where(where);
    const resolvedRows = resolveRowsLocale(
      rows as unknown as Record<string, unknown>[],
      input.locale,
      input.defaultLocale,
    ) as PublicBlog[];
    return paginated(resolvedRows, total, input.page, input.pageSize);
  },
  [cacheTags.blogs],
);
