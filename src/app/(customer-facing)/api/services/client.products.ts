"use client";

import { useLocale } from "next-intl";
import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { Paginated } from "@/app/(customer-facing)/lib/http";
import type { ProductWithPromo } from "@/app/(customer-facing)/api/repositories/types";

export interface ProductsResponse extends Paginated<ProductWithPromo> {
  allLabels: string[];
}

export function useQueryProducts(
  params: {
    page: number;
    pageSize: number;
    labels?: string[];
    promo?: string;
    q?: string;
  },
  initialData?: ProductsResponse,
) {
  const locale = useLocale();
  const sp = new URLSearchParams();
  sp.set("page", String(params.page));
  sp.set("pageSize", String(params.pageSize));
  sp.set("locale", locale);
  if (params.labels?.length) sp.set("labels", params.labels.join(","));
  if (params.promo) sp.set("promo", params.promo);
  if (params.q) sp.set("q", params.q);

  return useApiQuery<ProductsResponse>(
    queryKeys.products.list({ ...params, locale }),
    `/v1/products?${sp.toString()}`,
    { staleTime: 60_000, initialData },
  );
}
