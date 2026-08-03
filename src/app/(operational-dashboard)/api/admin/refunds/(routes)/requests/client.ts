"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { RefundRequestRow } from "@/app/(operational-dashboard)/api/admin/refunds/repositories/refund-requests";
export type { RefundRequestRow };

const basePath = "/refunds/requests";

export const refundRequestKeys = {
  all: ["admin", "refund-requests"] as const,
  list: (p: ListParams) => ["admin", "refund-requests", "list", p] as const,
};

export function useRefundRequests(params: ListParams) {
  return useQuery({
    queryKey: refundRequestKeys.list(params),
    queryFn: async (): Promise<Paginated<RefundRequestRow>> => {
      const { data } = await apiClient.get<Paginated<RefundRequestRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 10000, // poll so new requests appear promptly
  });
}
