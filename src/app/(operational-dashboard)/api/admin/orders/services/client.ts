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
import type { OrderListRow } from "./server";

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
        `/api/admin/orders?${listParamsToQuery(params)}`,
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
    queryFn: async (): Promise<any> => {
      const { data } = await apiClient.get(`/api/admin/orders/${code}`);
      return data;
    },
  });
}

export function useGenerateOrderLink() {
  return useMutation({
    mutationFn: async (input: { productId: string; customerId: string }): Promise<{ url: string }> => {
      const { data } = await apiClient.post("/api/admin/orders/link", input);
      return data;
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/api/admin/orders/${id}/cancel`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
