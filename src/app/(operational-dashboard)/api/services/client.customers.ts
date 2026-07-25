'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '@/app/(operational-dashboard)/lib/api-client';
import type { Paginated } from '@/app/(operational-dashboard)/lib/http';
import type { CustomerRow } from '@/app/(operational-dashboard)/api/repositories/customers';
export type { CustomerRow };

const basePath = '/v1/customers';

export interface CustomerListParams {
  page: number;
  pageSize: number;
  sort?: string;
  order?: 'asc' | 'desc';
  q?: string;
}

export const customerKeys = {
  all: ['admin', 'customers'] as const,
  list: (p: CustomerListParams) => ['admin', 'customers', 'list', p] as const,
  detail: (id: string) => ['admin', 'customers', 'detail', id] as const,
  lead: (token: string) => ['admin', 'customers', 'lead', token] as const,
};

function toQuery(p: CustomerListParams): string {
  const sp = new URLSearchParams();
  sp.set('page', String(p.page));
  sp.set('pageSize', String(p.pageSize));
  if (p.sort) sp.set('sort', p.sort);
  if (p.order) sp.set('order', p.order);
  if (p.q) sp.set('q', p.q);
  return sp.toString();
}

export function useCustomers(params: CustomerListParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: async (): Promise<Paginated<CustomerRow>> => {
      const { data } = await apiClient.get<Paginated<CustomerRow>>(
        `${basePath}?${toQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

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

export function useGenerateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<{ customerLink: string; url: string }> => {
      const { data } = await apiClient.post(`${basePath}/lead`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useGetLeadURL(leadToken: string | null) {
  return useQuery({
    queryKey: customerKeys.lead(leadToken ?? ''),
    enabled: !!leadToken,
    queryFn: async (): Promise<{ customer: string; url: string }> => {
      const { data } = await apiClient.get(`${basePath}/lead?leadToken=${leadToken}`);
      return data;
    },
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      name: string;
      email: string;
      phone: string;
    }) => {
      const { data } = await apiClient.post<CustomerRow>(basePath, input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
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
