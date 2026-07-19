import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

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
      // No client query for the order/invoice yet (server-fetched); no-op here.
      queryClient.invalidateQueries();
    },
  });
};
