'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/app/(operational-dashboard)/lib/api-client';
import { customerKeys } from '../client';

const basePath = '/customers';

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
