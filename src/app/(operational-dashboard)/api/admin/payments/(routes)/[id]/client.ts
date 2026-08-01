"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { paymentKeys } from "../client";

const basePath = "/payments";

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
        `${basePath}/${id}`,
      );
      return data;
    },
  });
}
