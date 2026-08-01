"use client";

import { useLocale } from "next-intl";
import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { SearchResults } from "@/app/(customer-facing)/api/customer/search/repositories/search";

export function useQuerySearch(q: string) {
  const locale = useLocale();
  return useApiQuery<SearchResults>(
    queryKeys.search.q(q, locale),
    `/search?q=${encodeURIComponent(q)}&locale=${locale}`,
    { staleTime: 60_000, enabled: q.trim().length > 0 },
  );
}
