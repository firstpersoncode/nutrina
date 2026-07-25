"use client";

import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation } from '@tanstack/react-query';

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
