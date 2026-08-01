import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = "/refunds"

export interface RefundVerifyParams {
  orderId: string;
  code: string;
}

export const useMutateRefundVerify = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: RefundVerifyParams): Promise<{ refundId: string }> => {
      const { data: result } = await apiClient.post<{ refundId: string }>(
        `${basePath}/verify`,
        data,
      );
      return result;
    },
    onSuccess: (_data, variables) => {
      // The invoice page is server-rendered; the server route purges the
      // `orders`/`refunds` caches. Invalidate the matching client keys so any
      // client query refetches on next render.
      queryClient.invalidateQueries({ queryKey: queryKeys.refunds.open(variables.orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });
};
