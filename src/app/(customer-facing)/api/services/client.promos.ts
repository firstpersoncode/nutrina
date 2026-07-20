"use client";

import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { Paginated } from "@/app/(customer-facing)/lib/http";
import type { PublicPromo } from "@/app/(customer-facing)/api/repositories/types";

export interface PromosResponse extends Paginated<PublicPromo> {
  allLabels: string[];
}

export function useQueryPromos(
  params: { page: number; pageSize: number; label?: string },
  initialData?: PromosResponse,
) {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page));
  sp.set("pageSize", String(params.pageSize));
  if (params.label) sp.set("label", params.label);

  return useApiQuery<PromosResponse>(
    queryKeys.promos.list(params),
    `/v1/promos?${sp.toString()}`,
    { staleTime: 60_000, initialData },
  );
}
