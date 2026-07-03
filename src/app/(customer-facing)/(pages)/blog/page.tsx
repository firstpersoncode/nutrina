import Link from "next/link";
import { listPublishedBlogs, getResolvedContent } from "@/app/(customer-facing)/lib/catalog";
import { BlogCard } from "../../components/blog-card";
import { Pager } from "../../components/pager";

export const metadata = { title: "Blog" };

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const [result, content] = await Promise.all([
    listPublishedBlogs({ page, pageSize: 10 }),
    getResolvedContent(),
  ]);
  const featured = content.featuredBlogs.filter((b) => b.status === "published");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Blog</h1>
        <Link href="/blog/submit" className="text-sm text-brand-dark hover:underline">
          Submit a post
        </Link>
      </div>

      {featured.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">Featured</h2>
          <div className="grid grid-cols-1 gap-3">
            {featured.map((b) => (
              <BlogCard key={b.id} blog={b} />
            ))}
          </div>
        </section>
      )}

      <h2 className="mb-3 text-lg font-semibold">Latest</h2>
      {result.data.length === 0 ? (
        <p className="text-gray-500">No posts yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {result.data.map((b) => (
            <BlogCard key={b.id} blog={b} />
          ))}
        </div>
      )}
      <Pager basePath="/blog" searchParams={sp} page={result.page} totalPages={result.totalPages} />
    </div>
  );
}
