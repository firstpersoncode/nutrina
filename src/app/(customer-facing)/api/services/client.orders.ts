import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation } from '@tanstack/react-query';

const basePath = '/v1/orders'

export type DurationKind = 'week' | '2weeks' | 'month' | 'months' | 'year';

export interface CreateOrderParams {
  productIds: string[];
  durationKind: DurationKind;
  durationN?: number;
  startsAt: Date;
  deliveryTime: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  invoiceCode: string;
}

export const useMutateCreateOrder = () => {
  return useMutation({
    mutationFn: async (data: CreateOrderParams): Promise<CreateOrderResult> => {
      const { data: result } = await apiClient.post<CreateOrderResult>(basePath, {
        ...data,
        startsAt: data.startsAt.toISOString(),
      });
      return result;
    },
  });
};
