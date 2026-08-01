import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';
import type { AddressPayload, AddressRow } from '../../client';

const basePath = "/customers/address"

export const useMutateUpdateAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; data: Partial<AddressPayload> }): Promise<AddressRow> => {
      const { data: row } = await apiClient.patch<AddressRow>(`${basePath}/${params.id}`, params.data);
      return row;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() });
    },
  });
};
