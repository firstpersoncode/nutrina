"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/api/api-client";

export interface CourierProfile {
  id: string;
  name: string;
  phone: string;
}

export const profileKeys = { me: ["courier", "profile"] as const };

export function useCourierProfile(initial?: CourierProfile) {
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: async (): Promise<CourierProfile> => {
      const { data } = await apiClient.get<CourierProfile>("/api/courier/profile");
      return data;
    },
    initialData: initial,
  });
}

export function useUpdateCourierProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await apiClient.patch<CourierProfile>(
        "/api/courier/profile",
        { name },
      );
      return data;
    },
    onSuccess: (data) => qc.setQueryData(profileKeys.me, data),
  });
}
