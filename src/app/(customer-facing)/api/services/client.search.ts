"use client";

import { useLocale } from "next-intl";
import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { SearchResults } from "@/app/(customer-facing)/api/repositories/search";

export function useQuerySearch(q: string) {
  const locale = useLocale();
  return useApiQuery<SearchResults>(
    queryKeys.search.q(q, locale),
    `/v1/search?q=${encodeURIComponent(q)}&locale=${locale}`,
    { staleTime: 60_000, enabled: q.trim().length > 0 },
  );
}
