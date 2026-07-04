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
import type { PaymentListRow } from "./server";

export const paymentKeys = {
  all: ["admin", "payments"] as const,
  list: (p: ListParams) => ["admin", "payments", "list", p] as const,
  detail: (id: string) => ["admin", "payments", "detail", id] as const,
};

export interface PaymentDetail {
  id: string;
  code: string | null;
  orderId: string;
  status: string;
  method: string | null;
  total: number;
  createdAt: string;
  expiredAt: string | null;
  paidAt: string | null;
  finishedAt: string | null;
  cancelledAt: string | null;
  gatewayRef: string | null;
  order:
    | {
        id: string;
        customer: { name: string; email: string; phone: string } | null;
        // Proof lives in payment_proofs, reached through the fulfillment.
        fulfillments: {
          paymentProofs: {
            id: string;
            objectKey: string | null;
            url: string | null;
            fileName: string | null;
          }[];
        }[];
      }
    | null;
}

export function usePayment(id: string | null) {
  return useQuery({
    queryKey: paymentKeys.detail(id ?? ""),
    enabled: !!id,
    queryFn: async (): Promise<PaymentDetail> => {
      const { data } = await apiClient.get<PaymentDetail>(
        `/api/admin/payments/${id}`,
      );
      return data;
    },
  });
}

export function usePayments(params: ListParams) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: async (): Promise<Paginated<PaymentListRow>> => {
      const { data } = await apiClient.get<Paginated<PaymentListRow>>(
        `/api/admin/payments?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useMarkPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      code: string;
      key: string;
      fileName?: string;
      contentType?: string;
    }) => {
      await apiClient.post(`/api/admin/payments/${input.code}/paid`, {
        key: input.key,
        fileName: input.fileName,
        contentType: input.contentType,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}

export function useFinishPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/api/admin/payments/${id}/finish`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}

export function useCancelPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/api/admin/payments/${id}/cancel`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}
