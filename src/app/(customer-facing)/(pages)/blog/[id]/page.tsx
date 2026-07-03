import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { getPublicBlog } from "@/app/(customer-facing)/lib/catalog";
import { shortDate } from "../../../lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const b = await getPublicBlog(id);
  if (!b) return { title: "Blog" };
  return {
    title: b.metaTitle || b.title,
    description: b.metaDescription || b.description || undefined,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getPublicBlog(id);
  if (!blog) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-semibold">{blog.title}</h1>
      {blog.publishedAt && (
        <div className="mt-2 text-sm text-gray-500">{shortDate(blog.publishedAt)}</div>
      )}
      {blog.pictures[0] && (
        <div className="relative my-6 h-72 overflow-hidden rounded-xl bg-gray-100">
          <Image src={blog.pictures[0]} alt={blog.title} fill className="object-cover" sizes="100vw" priority />
        </div>
      )}
      {blog.description && <p className="text-lg text-gray-600">{blog.description}</p>}
      {blog.content && (
        <div
          className="prose mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      )}
    </article>
  );
}
