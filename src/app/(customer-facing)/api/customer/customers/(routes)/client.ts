import { apiClient } from '@/app/(customer-facing)/lib/api-client';
import { QueryObserverOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiQuery } from '@/app/(customer-facing)/lib/query';
import { queryKeys } from '@/app/(customer-facing)/lib/query-keys';

const basePath = "/customers"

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

/* addresses — shared types used by ./address/client.ts and ./address/[id]/client.ts */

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
