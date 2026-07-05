import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicPageBySlug } from "@/app/(customer-facing)/lib/catalog";
import { PAGE_TEMPLATES } from "./templates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPageBySlug(!slug || slug.includes("home") ? "home" : slug.join("/"));
  if (!page) return { title: "Page" };
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || page.description || undefined,
  };
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const page = await getPublicPageBySlug(slug.join("/"));
  if (!page) notFound();

  const Renderer = PAGE_TEMPLATES[page.template];
  if (!Renderer) notFound();

  return <Renderer content={page.content as Record<string, unknown>} />;
}
