import "server-only";
import { withCache } from "@/app/(customer-facing)/lib/cache";
import { paginated, type Paginated } from "@/app/(customer-facing)/lib/http";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import type { PublicBlog } from "./types";
import { resolveEntityRefs } from "./entity-refs";

export const getPublicBlogBySlug = withCache(
  "catalog:blog-by-slug",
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
);

export const listPublishedBlogs = withCache(
  "catalog:list-blogs",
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
);
