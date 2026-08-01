"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { refundKeys } from "../client";

const basePath = "/refunds";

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
        `${basePath}/${id}`,
      );
      return data;
    },
  });
}
