import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import { type BlogMeta } from "./blog-post";

export const BLOG_TEMPLATES: Record<
  string,
  ComponentType<{ blog: BlogMeta; content: Record<string, unknown> }>
> = {
  "blog-post": dynamic(() => import('./blog-post')),
};

export type { BlogMeta };
