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
import type { RefundListRow } from "./server";

export const refundKeys = {
  all: ["admin", "refunds"] as const,
  list: (p: ListParams) => ["admin", "refunds", "list", p] as const,
  detail: (id: string) => ["admin", "refunds", "detail", id] as const,
};

export interface RefundDetail {
  id: string;
  code: string | null;
  orderId: string;
  status: string;
  method: string | null;
  total: number;
  createdAt: string;
  expiredAt: string | null;
  refundAt: string | null;
  cancelledAt: string | null;
  finishedAt: string | null;
  refundProof: string | null;
  order: { id: string; customer: { name: string; email: string; phone: string } | null } | null;
}

export function useRefund(id: string | null) {
  return useQuery({
    queryKey: refundKeys.detail(id ?? ""),
    enabled: !!id,
    queryFn: async (): Promise<RefundDetail> => {
      const { data } = await apiClient.get<RefundDetail>(
        `/api/admin/refunds/${id}`,
      );
      return data;
    },
  });
}

export function useRefunds(params: ListParams) {
  return useQuery({
    queryKey: refundKeys.list(params),
    queryFn: async (): Promise<Paginated<RefundListRow>> => {
      const { data } = await apiClient.get<Paginated<RefundListRow>>(
        `/api/admin/refunds?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

function useRefundAction(action: "cancel" | "finish") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/api/admin/refunds/${id}/${action}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundKeys.all }),
  });
}

export const useCancelRefund = () => useRefundAction("cancel");
export const useFinishRefund = () => useRefundAction("finish");
