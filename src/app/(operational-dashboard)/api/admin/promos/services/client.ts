"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/lib/list-store";
import type { PromoRow } from "./server";

export type PromoInput = {
  code: string;
  title: string;
  status?: "draft" | "active" | "expired" | "archived";
  pictures?: string[];
  labels?: string[];
  description?: string;
  content?: string;
  startsAt?: string;
  endsAt?: string;
  applicableProducts?: string[];
  applicableOrderMinDays?: number;
  applicableOrderMaxDays?: number;
  quantity?: number;
  discountPercent?: number;
  discountAmount?: number;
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
        `/api/admin/promos?${listParamsToQuery(params)}`,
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
      const { data } = await apiClient.post<PromoRow>("/api/admin/promos", input);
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
        `/api/admin/promos/${id}`,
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
      await apiClient.delete(`/api/admin/promos/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}
