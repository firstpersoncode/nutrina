"use client";

import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation } from '@tanstack/react-query';
import { useApiQuery } from '@/app/(customer-facing)/lib/query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = '/v1/orders'

export type DurationKind = 'week' | '2weeks' | 'month' | 'months' | 'year';

export interface CreateOrderParams {
  productIds: string[];
  durationKind: DurationKind;
  deliveryTime: string;
  durationN?: number;
  startsAt: Date | string;
  notes?: Record<string, string>;
}

export const useCreateOrder = () => {
  return useMutation({
    mutationFn: async (data: CreateOrderParams): Promise<{ invoiceCode: string }> => {
      const { data: result } = await apiClient.post<{ invoiceCode: string }>(basePath, data);
      return result;
    },
  });
};

export interface OrderVerifyData {
  product: {
    id: string;
    title: string;
    price: number;
    template: string;
    code: string | null;
  };
  autoPromo: { code: string; discountPercent: number | null; discountAmount: number | null } | null;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    addresses: unknown[];
  } | null;
}

export function useQueryOrderVerify(orderCode: string | null) {
  return useApiQuery<OrderVerifyData>(
    queryKeys.orders.verify(orderCode ?? ""),
    `${basePath}/verify?order=${encodeURIComponent(orderCode ?? "")}`,
    { enabled: !!orderCode, staleTime: 60_000 },
  );
}

export interface InvoiceData {
  order: unknown;
  payment: unknown;
  methods: unknown[];
  activeRefund: { status: string } | null;
  isPaid: boolean;
  openRequest: boolean;
  canRefund: boolean;
  proofWaLink: string | undefined;
  fulfillments: { paymentProofs: { id: string; fileName: string | null; src: string }[] }[];
  receipts: { refundProofs: { id: string; fileName: string | null; src: string }[] }[];
}

export function useQueryInvoice(invoiceCode: string | null) {
  return useApiQuery<InvoiceData>(
    queryKeys.orders.invoice(invoiceCode ?? ""),
    `${basePath}/invoice?code=${encodeURIComponent(invoiceCode ?? "")}`,
    { enabled: !!invoiceCode, staleTime: 30_000 },
  );
}
