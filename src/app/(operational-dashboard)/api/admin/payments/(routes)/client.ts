"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { PaymentListRow } from "@/app/(operational-dashboard)/api/admin/payments/repositories/payments";
export type {  PaymentListRow  };

const basePath = "/payments";

export const paymentKeys = {
  all: ["admin", "payments"] as const,
  list: (p: ListParams) => ["admin", "payments", "list", p] as const,
  detail: (id: string) => ["admin", "payments", "detail", id] as const,
};

export function usePayments(params: ListParams) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: async (): Promise<Paginated<PaymentListRow>> => {
      const { data } = await apiClient.get<Paginated<PaymentListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
