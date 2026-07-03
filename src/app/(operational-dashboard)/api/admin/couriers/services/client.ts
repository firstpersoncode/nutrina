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
import type { CourierRow } from "./server";

export const courierKeys = {
  all: ["admin", "couriers"] as const,
  list: (p: ListParams) => ["admin", "couriers", "list", p] as const,
};

export function useCouriers(params: ListParams) {
  return useQuery({
    queryKey: courierKeys.list(params),
    queryFn: async (): Promise<Paginated<CourierRow>> => {
      const { data } = await apiClient.get<Paginated<CourierRow>>(
        `/api/admin/couriers?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateCourier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; phone: string }) => {
      const { data } = await apiClient.post<CourierRow>(
        "/api/admin/couriers",
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}

export function useUpdateCourier(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name?: string; phone?: string }) => {
      const { data } = await apiClient.patch<CourierRow>(
        `/api/admin/couriers/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}

export function useDeleteCourier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/admin/couriers/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}
