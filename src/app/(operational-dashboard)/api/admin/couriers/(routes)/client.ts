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
import type { CourierRow } from "@/app/(operational-dashboard)/api/admin/couriers/repositories/couriers";
export type { CourierRow };

const basePath = "/couriers";

export const courierKeys = {
  all: ["admin", "couriers"] as const,
  list: (p: ListParams) => ["admin", "couriers", "list", p] as const,
};

export function useCouriers(params: ListParams) {
  return useQuery({
    queryKey: courierKeys.list(params),
    queryFn: async (): Promise<Paginated<CourierRow>> => {
      const { data } = await apiClient.get<Paginated<CourierRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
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
        basePath,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}
