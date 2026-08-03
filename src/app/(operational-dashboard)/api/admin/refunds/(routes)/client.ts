"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { RefundListRow } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refunds";
export type { RefundListRow };

const basePath = "/refunds";

export const refundKeys = {
  all: ["admin", "refunds"] as const,
  list: (p: ListParams) => ["admin", "refunds", "list", p] as const,
  detail: (id: string) => ["admin", "refunds", "detail", id] as const,
};

export function useRefunds(params: ListParams) {
  return useQuery({
    queryKey: refundKeys.list(params),
    queryFn: async (): Promise<Paginated<RefundListRow>> => {
      const { data } = await apiClient.get<Paginated<RefundListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}
