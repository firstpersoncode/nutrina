import { Link } from "@/app/(customer-facing)/i18n/navigation";
import Image from "next/image";
import { shortDate } from "../lib/format";

export interface BlogCardData {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  pictures: string[];
  publishedAt: Date | string | null;
}

export function BlogCard({ blog }: { blog: BlogCardData }) {
  const img = blog.pictures[0];
  return (
    <Link
      href={`/blog/${blog.slug}`}
      className="group flex gap-4 overflow-hidden rounded-lg border bg-white p-3 transition hover:shadow-md"
    >
      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded bg-gray-100">
        {img ? (
          <Image src={img} alt={blog.title} fill className="object-cover" sizes="128px" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-300">No image</div>
        )}
      </div>
      <div>
        <div className="font-medium">{blog.title}</div>
        {blog.description && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-500">{blog.description}</p>
        )}
        {blog.publishedAt && (
          <div className="mt-1 text-xs text-gray-400">{shortDate(blog.publishedAt)}</div>
        )}
      </div>
    </Link>
  );
}
