'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/(operational-dashboard)/lib/api-client';
import type { CustomerRow } from '@/app/(operational-dashboard)/api/admin/customers/repositories/customers';
import { customerKeys } from '../client';

const basePath = '/customers';

export interface CustomerAddress {
  id: string;
  province: string;
  city: string;
  address: string;
  lat: number | null;
  lng: number | null;
  contact: string | null;
  isPrimary: boolean;
}
export type CustomerDetail = CustomerRow & { addresses: CustomerAddress[] };

export function useCustomer(id: string | null) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? ''),
    enabled: !!id,
    queryFn: async (): Promise<CustomerDetail> => {
      const { data } = await apiClient.get<CustomerDetail>(`${basePath}/${id}`);
      return data;
    },
  });
}

export function useUpdateCustomer(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      input: Partial<{
        name: string;
        email: string;
        phone: string;
      }>,
    ) => {
      const { data } = await apiClient.patch<CustomerRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}
