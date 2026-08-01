"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";
import type { CourierRow } from "@/app/(delivery-dashboard)/api/courier/couriers/repositories/couriers";
export type { CourierRow };

const basePath = "/couriers/profile";

export const profileKeys = { me: ["courier", "profile"] as const };

export function useCourierProfile(initial?: CourierRow) {
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: async (): Promise<CourierRow> => {
      const { data } = await apiClient.get<CourierRow>(basePath);
      return data;
    },
    initialData: initial,
  });
}

export function useUpdateCourierProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await apiClient.patch<CourierRow>(basePath, { name });
      return data;
    },
    onSuccess: (data) => qc.setQueryData(profileKeys.me, data),
  });
}
