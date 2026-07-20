"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";

export interface Branding {
  companyName: string;
  logo: string | null;
}

const basePath = "/v1/site-config";

export const courierSiteConfigKeys = {
  branding: ["courier", "site-config", "branding"] as const,
};

export function useBranding() {
  return useQuery({
    queryKey: courierSiteConfigKeys.branding,
    queryFn: async (): Promise<Branding> => {
      const { data } = await apiClient.get<Branding>(basePath);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
