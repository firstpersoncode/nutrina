"use client";

import { useSearchParams } from "next/navigation";
import { Link } from "@/app/(customer-facing)/i18n/navigation";
import { useQuerySearch } from "@/app/(customer-facing)/api/customer/search/(routes)/client";
import { ProductCard } from "@/app/(customer-facing)/components/product-card";
import { PromoCard } from "@/app/(customer-facing)/components/promo-card";
import { BlogCard } from "@/app/(customer-facing)/components/blog-card";

export default function PageSearchTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const sp = useSearchParams();
  const q = sp.get("q")?.trim() ?? "";
  const { data: results, isLoading } = useQuerySearch(q);

  const empty = q && !isLoading && results &&
    !results.products.length && !results.promos.length && !results.blogs.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-semibold">
        {q ? `Results for "${q}"` : "Search"}
      </h1>

      {!q && <p className="mt-4 text-gray-500">Type a query in the search box above.</p>}
      {isLoading && <p className="mt-4 text-gray-500">Searching…</p>}
      {empty && <p className="mt-4 text-gray-500">No matches found.</p>}

      {results && results.products.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Products</h2>
            <Link href={`/products?q=${encodeURIComponent(q)}`} className="text-sm text-brand-dark hover:underline">
              See all products
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {results.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {results && results.promos.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">Promos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.promos.map((p) => (
              <PromoCard key={p.id} promo={p} />
            ))}
          </div>
        </section>
      )}

      {results && results.blogs.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">Blog posts</h2>
          <div className="grid grid-cols-1 gap-3">
            {results.blogs.map((b) => (
              <BlogCard key={b.id} blog={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
