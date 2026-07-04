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
  total: number;
  reason: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankAccountName: string | null;
  createdAt: string;
  expiredAt: string | null;
  refundAt: string | null;
  cancelledAt: string | null;
  finishedAt: string | null;
  order:
    | {
        id: string;
        customer: { name: string; email: string; phone: string } | null;
        // Proof lives in refund_proofs, reached through the receipt.
        receipts: {
          refundProofs: {
            id: string;
            objectKey: string | null;
            url: string | null;
            fileName: string | null;
          }[];
        }[];
      }
    | null;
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

// Approve a refund with a proof image (mirror of useMarkPaid).
export function useRefundRefunded() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      code: string;
      key: string;
      fileName?: string;
      contentType?: string;
    }) => {
      await apiClient.post(`/api/admin/refunds/${input.code}/refunded`, {
        key: input.key,
        fileName: input.fileName,
        contentType: input.contentType,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundKeys.all }),
  });
}
