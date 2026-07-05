import type { ComponentType } from "react";
import { BlogPostTemplate, type BlogMeta } from "./blog-post";

// FE render registry: map a blog's template name → its render component.
// Add a component here when a new template is introduced (mirror of the
// dashboard's lib/blog-templates registry).
export const BLOG_TEMPLATES: Record<
  string,
  ComponentType<{ blog: BlogMeta; content: Record<string, unknown> }>
> = {
  "blog-post": BlogPostTemplate,
};

export type { BlogMeta };
