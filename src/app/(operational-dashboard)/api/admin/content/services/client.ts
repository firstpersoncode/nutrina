"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import type { SiteConfigRow } from "@/app/(operational-dashboard)/lib/site-config";

export type SiteConfigInput = Partial<
  Pick<
    SiteConfigRow,
    | "featuredProducts"
    | "featuredPromos"
    | "heroBanners"
    | "sectionProducts"
    | "sectionPromos"
    | "featuredBlogs"
    | "productFilters"
  >
>;

export const contentKeys = { config: ["admin", "content", "config"] as const };

export function useSiteConfig(initial?: SiteConfigRow) {
  return useQuery({
    queryKey: contentKeys.config,
    queryFn: async (): Promise<SiteConfigRow> => {
      const { data } = await apiClient.get<SiteConfigRow>("/api/admin/content");
      return data;
    },
    initialData: initial,
  });
}

export function useUpdateSiteConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SiteConfigInput) => {
      const { data } = await apiClient.patch<SiteConfigRow>(
        "/api/admin/content",
        input,
      );
      return data;
    },
    onSuccess: (data) => qc.setQueryData(contentKeys.config, data),
  });
}
