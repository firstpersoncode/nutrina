"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";

const basePath = "/v1/auth";

export interface CourierMe {
  id: string;
  name: string;
  phone: string;
}

export const courierAuthKeys = {
  me: ["courier", "auth", "me"] as const,
};

export function useCurrentCourier() {
  return useQuery({
    queryKey: courierAuthKeys.me,
    queryFn: async (): Promise<CourierMe> => {
      const { data } = await apiClient.get<CourierMe>(basePath);
      return data;
    },
    retry: false,
  });
}

export function useRequestCourierOtp() {
  return useMutation({
    mutationFn: async (phone: string) => {
      await apiClient.post(`${basePath}/request`, { phone });
    },
  });
}

export function useVerifyCourierOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { phone: string; code: string }) => {
      const { data } = await apiClient.post<CourierMe>(`${basePath}/verify`, input);
      return data;
    },
    onSuccess: (data) => {
      qc.setQueryData(courierAuthKeys.me, data);
    },
  });
}

export function useCourierSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(basePath);
    },
    onSuccess: () => qc.clear(),
  });
}
