"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { OrderDetail } from "@/app/(operational-dashboard)/api/admin/orders/repositories/orders";
import { orderKeys } from "../client";
export type { OrderDetail };

const basePath = "/orders";

export function useOrder(code: string | null) {
  return useQuery({
    queryKey: orderKeys.detail(code ?? ""),
    enabled: !!code,
    queryFn: async (): Promise<OrderDetail> => {
      const { data } = await apiClient.get<OrderDetail>(`${basePath}/${code}`);
      return data;
    },
  });
}
