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
import type { RefundRequestRow } from "@/app/(operational-dashboard)/api/repositories/refund-requests";
export type {  RefundRequestRow  };

const basePath = "/v1/refund-requests";

export interface ApproveResult {
  phone: string;
  code: string;
  message: string;
  waLink: string;
}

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

export function useApproveRefundRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<ApproveResult> => {
      const { data } = await apiClient.post<ApproveResult>(
        `${basePath}/${id}/approve`,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundRequestKeys.all }),
  });
}

export function useRejectRefundRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundRequestKeys.all }),
  });
}
