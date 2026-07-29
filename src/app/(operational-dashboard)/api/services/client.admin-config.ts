"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/admin-config";

export interface AdminConfig {
  googleSheetsClientEmail: string | null;
  googleSheetsPrivateKeySet: boolean;
  contactWhatsapp: string | null;
  updatedAt: string;
}

export interface AdminConfigInput {
  googleSheetsClientEmail?: string | null;
  googleSheetsPrivateKey?: string;
  contactWhatsapp?: string | null;
}

export const adminConfigKeys = {
  get: ["admin", "admin-config"] as const,
};

export function useAdminConfig() {
  return useQuery({
    queryKey: adminConfigKeys.get,
    queryFn: async (): Promise<AdminConfig> => {
      const { data } = await apiClient.get<AdminConfig>(basePath);
      return data;
    },
  });
}

export function useUpdateAdminConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AdminConfigInput): Promise<AdminConfig> => {
      const { data } = await apiClient.patch(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: adminConfigKeys.get }),
  });
}
