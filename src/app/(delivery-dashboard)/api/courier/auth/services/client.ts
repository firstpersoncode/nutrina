"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/api/api-client";

export function useRequestCourierOtp() {
  return useMutation({
    mutationFn: async (phone: string) => {
      await apiClient.post("/api/courier/auth/request", { phone });
    },
  });
}

export function useVerifyCourierOtp() {
  return useMutation({
    mutationFn: async (input: { phone: string; code: string }) => {
      const { data } = await apiClient.post("/api/courier/auth/verify", input);
      return data as { id: string; name: string };
    },
  });
}

export function useCourierSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete("/api/courier/auth");
    },
    onSuccess: () => qc.clear(),
  });
}
