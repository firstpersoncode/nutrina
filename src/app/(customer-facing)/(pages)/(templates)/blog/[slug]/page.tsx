import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicBlogBySlug } from "@/app/(customer-facing)/lib/catalog";
import { BLOG_TEMPLATES } from "./templates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublicBlogBySlug(slug);
  if (!blog) return { title: "Blog Post" };
  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.description || undefined,
  };
}

export default async function CmsBlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getPublicBlogBySlug(slug);
  if (!blog) notFound();

  const Renderer = BLOG_TEMPLATES[blog.template] ?? BLOG_TEMPLATES["blog-detail"];
  if (!Renderer) notFound();

  return (
    <Renderer
      blog={blog}
      content={blog.content as Record<string, unknown>}
    />
  );
}
