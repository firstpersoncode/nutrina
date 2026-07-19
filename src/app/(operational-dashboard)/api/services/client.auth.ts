"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/auth";

export interface AdminMe {
  id: string;
  name?: string;
  accessLevel: number;
}

export const adminAuthKeys = {
  me: ["admin", "auth", "me"] as const,
};

export function useCurrentAdmin() {
  return useQuery({
    queryKey: adminAuthKeys.me,
    queryFn: async (): Promise<AdminMe> => {
      const { data } = await apiClient.get<AdminMe>(basePath);
      return data;
    },
    retry: false,
  });
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { username: string; password: string }) => {
      const { data } = await apiClient.post(basePath, input);
      return data as AdminMe;
    },
    onSuccess: (data) => {
      qc.setQueryData(adminAuthKeys.me, data);
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(basePath);
    },
    onSuccess: () => {
      qc.removeQueries({ queryKey: adminAuthKeys.me });
    },
  });
}
