"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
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

/**
 * Client-side guard for protected courier pages. Triggers a client-side
 * redirect to the sign-in page when unauthenticated. Returns the resolved
 * courier (or null while loading / redirecting) so the page can render
 * nothing until ready.
 */
export function useRequireCourierPage(currentPath: string) {
  const { data: courier, isLoading, isError } = useCurrentCourier();
  const router = useRouter();

  const redirecting = isLoading ? false : !courier || isError;

  useEffect(() => {
    if (isLoading) return;
    if (!courier || isError) {
      router.replace(
        `/courier/sign-in?redirect=${encodeURIComponent(currentPath)}`,
      );
    }
  }, [courier, isError, isLoading, currentPath, router]);

  return { courier: courier ?? null, isLoading, redirecting };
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
