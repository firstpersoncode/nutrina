import {
  listActiveProducts,
  getActiveProductLabels,
} from "@/app/(customer-facing)/lib/catalog";
import { getSiteConfig } from "@/app/(customer-facing)/lib/site-config";
import { ProductCard } from "../../components/product-card";
import { ProductFilters, type FilterChip } from "./components/product-filters";
import { Pager } from "../../components/pager";

export const metadata = { title: "Products" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const labels = (sp.labels ?? "").split(",").filter(Boolean);

  const [result, allLabels, config] = await Promise.all([
    listActiveProducts({
      page,
      pageSize: 12,
      labels,
      promoCode: sp.promo,
      q: sp.q,
    }),
    getActiveProductLabels(),
    getSiteConfig(),
  ]);

  // Chips come from dashboard config; fall back to product labels if unset.
  const chips: FilterChip[] =
    config.productFilters.length > 0
      ? config.productFilters
      : allLabels.map((l) => ({ label: l, type: "label" as const, value: l }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-semibold">Products</h1>
      {sp.promo && (
        <div className="mb-4 rounded-md bg-brand/10 px-4 py-2 text-sm text-brand-dark">
          Showing products for promo code <strong>{sp.promo}</strong>
        </div>
      )}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <ProductFilters chips={chips} />
        </aside>
        <div>
          {result.data.length === 0 ? (
            <p className="text-gray-500">No products found.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {result.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <Pager basePath="/products" searchParams={sp} page={result.page} totalPages={result.totalPages} />
        </div>
      </div>
    </div>
  );
}
