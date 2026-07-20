"use client";

import { useApiQuery } from "@/app/(customer-facing)/lib/query";
import { queryKeys } from "@/app/(customer-facing)/lib/query-keys";
import type { SearchResults } from "@/app/(customer-facing)/api/repositories/search";

export function useQuerySearch(q: string) {
  return useApiQuery<SearchResults>(
    queryKeys.search.q(q),
    `/v1/search?q=${encodeURIComponent(q)}`,
    { staleTime: 60_000, enabled: q.trim().length > 0 },
  );
}
