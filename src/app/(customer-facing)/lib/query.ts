"use client";

import { useQuery, type QueryObserverOptions } from "@tanstack/react-query";
import { apiClient } from "@/app/(customer-facing)/lib/api-client";

// Layer 5 — single client-side GET helper so no hook re-implements the
// apiClient.get boilerplate (avoid duplicated fetch logic).
export function useApiQuery<T>(
  key: readonly unknown[],
  path: string,
  options?: Omit<QueryObserverOptions<T>, "queryKey" | "queryFn">,
) {
  return useQuery({
    ...options,
    queryKey: key as unknown[],
    queryFn: async (): Promise<T> => {
      const { data } = await apiClient.get<T>(path);
      return data;
    },
  });
}
