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
import type { OrderListRow, OrderDetail } from "@/app/(operational-dashboard)/api/repositories/orders";
export type { OrderListRow, OrderDetail };

const basePath = "/v1/orders";

export const orderKeys = {
  all: ["admin", "orders"] as const,
  list: (p: ListParams) => ["admin", "orders", "list", p] as const,
  detail: (id: string) => ["admin", "orders", "detail", id] as const,
};

export function useOrders(params: ListParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: async (): Promise<Paginated<OrderListRow>> => {
      const { data } = await apiClient.get<Paginated<OrderListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useOrder(code: string | null) {
  return useQuery({
    queryKey: ["admin", "orders", "detail", code],
    enabled: !!code,
    queryFn: async (): Promise<OrderDetail> => {
      const { data } = await apiClient.get<OrderDetail>(`${basePath}/${code}`);
      return data;
    },
  });
}

export function useGenerateOrderLink() {
  return useMutation({
    mutationFn: async (input: { productId: string; customerId: string }): Promise<{ url: string }> => {
      const { data } = await apiClient.post(`${basePath}/link`, input);
      return data;
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/cancel`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
