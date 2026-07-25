import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { QueryObserverOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiQuery } from '@/app/(customer-facing)/lib/query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = "/v1/customers"

interface Address {
  id: string;
  province: string;
  city: string;
  address: string;
  lat: number | null;
  lng: number | null;
  isPrimary: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
}

export const useQueryCustomer = (
  params?: Omit<QueryObserverOptions<{ customer: Customer | null }>, 'queryKey' | 'queryFn'>,
) => {
  return useApiQuery<{ customer: Customer | null }>(
    queryKeys.customer.me(),
    basePath,
    { staleTime: 60 * 1000, ...params },
  );
};

interface CustomerParams {
  name: string;
  email: string;
  phone: string;
}

export const useMutateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CustomerParams) => {
      await apiClient.post(basePath, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() });
    },
  });
};

/* addresses */

export interface AddressPayload {
  province: string;
  city: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  contact?: string | null;
}

export interface AddressRow {
  id: string;
  province: string;
  city: string;
  address: string;
  lat: number | null;
  lng: number | null;
  contact: string | null;
  isPrimary: boolean;
}

export const useMutateCreateAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AddressPayload): Promise<AddressRow> => {
      const { data: row } = await apiClient.post<AddressRow>(`${basePath}/address`, data);
      return row;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() });
    },
  });
};

export const useMutateUpdateAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; data: Partial<AddressPayload> }): Promise<AddressRow> => {
      const { data: row } = await apiClient.patch<AddressRow>(`${basePath}/address/${params.id}`, params.data);
      return row;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customer.me() });
    },
  });
};
