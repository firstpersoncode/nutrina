import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = "/v1/payments"

export interface PaymentMethodParams {
  orderId: string;
  method: string;
}

export const useMutatePaymentMethod = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PaymentMethodParams): Promise<{ method: string }> => {
      const { data: result } = await apiClient.post<{ method: string }>(
        `${basePath}/method`,
        data,
      );
      return result;
    },
    onSuccess: () => {
      // Order/invoice state is server-rendered (no client query yet); the
      // server route purges the `orders` Redis + Next.js caches. Invalidate
      // the orders prefix here so any future client order query stays fresh.
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });
};
