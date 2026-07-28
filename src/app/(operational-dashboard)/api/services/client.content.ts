"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { SiteConfigRow } from "@/app/(operational-dashboard)/api/repositories/site-config";

export type { SiteConfigRow };

const basePath = "/v1/content";

export type SiteConfigInput = Partial<
  Pick<
    SiteConfigRow,
    | "companyName"
    | "logo"
    | "navigations"
    | "footerLinks"
    | "footerText"
    | "contactWhatsapp"
    | "languages"
    | "defaultLanguage"
    | "translations"
  >
>;

export const contentKeys = { config: ["admin", "content", "config"] as const };

export function useSiteConfig(initial?: SiteConfigRow) {
  return useQuery({
    queryKey: contentKeys.config,
    queryFn: async (): Promise<SiteConfigRow> => {
      const { data } = await apiClient.get<SiteConfigRow>(basePath);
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
        basePath,
        input,
      );
      return data;
    },
    onSuccess: (data) => qc.setQueryData(contentKeys.config, data),
  });
}
