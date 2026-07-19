import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const basePath = "/v1/refunds"

export interface RefundRequestParams {
  orderId: string;
  reason: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
}

export const useMutateRefundRequest = () => {
  return useMutation({
    mutationFn: async (data: RefundRequestParams): Promise<{ requested: true }> => {
      const { data: result } = await apiClient.post<{ requested: true }>(
        `${basePath}/request`,
        data,
      );
      return result;
    },
  });
};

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
    onSuccess: () => {
      // The invoice page is server-rendered; refresh its order/refund state.
      queryClient.invalidateQueries();
    },
  });
};
