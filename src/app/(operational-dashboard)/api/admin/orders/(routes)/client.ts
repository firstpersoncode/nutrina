"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { OrderListRow } from "@/app/(operational-dashboard)/api/admin/orders/repositories/orders";
export type { OrderListRow };

const basePath = "/orders";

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
