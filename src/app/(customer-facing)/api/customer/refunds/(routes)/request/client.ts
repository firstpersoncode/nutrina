import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = "/refunds"

export interface RefundRequestParams {
  orderId: string;
  reason: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
}

export const useMutateRefundRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: RefundRequestParams): Promise<{ requested: true }> => {
      const { data: result } = await apiClient.post<{ requested: true }>(
        `${basePath}/request`,
        data,
      );
      return result;
    },
    onSuccess: (_data, variables) => {
      // The server route purges the order/refund Redis + Next.js caches.
      queryClient.invalidateQueries({ queryKey: queryKeys.refunds.open(variables.orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });
};
