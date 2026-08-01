"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { DeliveryListRow } from "@/app/(operational-dashboard)/api/admin/deliveries/repositories/deliveries";
export type { DeliveryListRow };

const basePath = "/deliveries";

export type DeliveryCreateInput = {
  orderCode: string;
  deliveryDate: string; // YYYY-MM-DD; time-of-day derived from the order
};

export const deliveryKeys = {
  all: ["admin", "deliveries"] as const,
  list: (p: ListParams) => ["admin", "deliveries", "list", p] as const,
  detail: (id: string) => ["admin", "deliveries", "detail", id] as const,
};

export function useDeliveries(params: ListParams) {
  return useQuery({
    queryKey: deliveryKeys.list(params),
    queryFn: async (): Promise<Paginated<DeliveryListRow>> => {
      const { data } = await apiClient.get<Paginated<DeliveryListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: DeliveryCreateInput) => {
      const { data } = await apiClient.post(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: deliveryKeys.all }),
  });
}
