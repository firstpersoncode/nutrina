import "server-only";
import { cache } from "@/app/(customer-facing)/lib/cache";
import { cacheKeys, cacheTags, cacheTtl } from "@/app/(customer-facing)/lib/cacheKeys";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import type { PublicBlog } from "./types";
import { resolveEntityRefs } from "./entity-refs";

export const getPublicBlogBySlug = cache(
  cacheKeys.blog.bySlug,
  cacheTtl.blog,
  async (slug: string): Promise<PublicBlog | null> => {
    const [row] = await db
      .select()
      .from(blogs)
      .where(and(eq(blogs.slug, slug), eq(blogs.status, "published")))
      .limit(1);
    if (!row) return null;
    const content = (await resolveEntityRefs(row.content)) as PublicBlog["content"];
    return { ...row, content };
  },
  (args) => [cacheTags.blogs, cacheTags.blog(args[0])],
);

export const listPublishedBlogs = cache(
  cacheKeys.blog.list,
  cacheTtl.blog,
  async (input: { page: number; pageSize: number }): Promise<Paginated<PublicBlog>> => {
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
    return paginated(rows, total, input.page, input.pageSize);
  },
  [cacheTags.blogs],
);
