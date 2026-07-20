"use client";

import { useSearchParams } from "next/navigation";
import { useQueryProducts, type ProductsResponse } from "@/app/(customer-facing)/api/services/client.products";
import { ProductCard } from "@/app/(customer-facing)/components/product-card";
import { ProductFilters, type FilterChip } from "./product-filters";
import { Pager } from "@/app/(customer-facing)/components/pager";

export default function ProductList({ initialData }: { initialData?: ProductsResponse }) {
  const sp = useSearchParams();
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const labels = (sp.get("labels") ?? "").split(",").filter(Boolean);
  const promo = sp.get("promo") ?? undefined;
  const q = sp.get("q") ?? undefined;

  // Only use server-provided initialData when params match (page 1, no filters).
  // For any other params, React Query fetches fresh data from the API route.
  const isInitial = page === 1 && labels.length === 0 && !promo && !q;

  const { data, isLoading } = useQueryProducts(
    { page, pageSize: 12, labels, promo, q },
    isInitial ? initialData : undefined,
  );

  const chips: FilterChip[] =
    data?.allLabels?.map((l) => ({ label: l, type: "label" as const, value: l })) ?? [];

  return (
    <div>
      {promo && (
        <div className='mb-4 rounded-md bg-brand/10 px-4 py-2 text-sm text-brand-dark'>
          Showing products for promo code <strong>{promo}</strong>
        </div>
      )}
      <div className='grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]'>
        <aside>
          <ProductFilters chips={chips} />
        </aside>
        <div>
          {isLoading ? (
            <p className="text-gray-500">Loading…</p>
          ) : data && data.data.length === 0 ? (
            <p className='text-gray-500'>No products found.</p>
          ) : (
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-3'>
              {data?.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <Pager
            basePath='/products'
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
          />
        </div>
      </div>
    </div>
  );
}
