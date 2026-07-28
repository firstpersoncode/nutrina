"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { PromoRow } from "@/app/(operational-dashboard)/api/repositories/promos";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
export type {  PromoRow  };

const basePath = "/v1/promos";

export type PromoInput = {
  code: string;
  title: string;
  template?: string;
  status?: "draft" | "active" | "expired" | "archived";
  pictures?: string[];
  labels?: string[];
  description?: string;
  content?: Record<string, unknown>;
  metaTitle?: string;
  metaDescription?: string;
  metaTags?: string[];
  discountPercent?: number;
  discountAmount?: number;
  translations?: ContentTranslations;
};

export const promoKeys = {
  all: ["admin", "promos"] as const,
  list: (p: ListParams) => ["admin", "promos", "list", p] as const,
};

export function usePromos(params: ListParams) {
  return useQuery({
    queryKey: promoKeys.list(params),
    queryFn: async (): Promise<Paginated<PromoRow>> => {
      const { data } = await apiClient.get<Paginated<PromoRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreatePromo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PromoInput) => {
      const { data } = await apiClient.post<PromoRow>(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}

export function useUpdatePromo(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PromoInput>) => {
      const { data } = await apiClient.patch<PromoRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}

export function useDeletePromo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}
