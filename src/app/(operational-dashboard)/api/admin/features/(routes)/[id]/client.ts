"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { featureKeys, type FeatureInput } from "../client";

const basePath = "/features";

export function useUpdateFeature(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<FeatureInput>) => {
      const { data } = await apiClient.patch(`${basePath}/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: featureKeys.all }),
  });
}

export function useDeleteFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: featureKeys.all }),
  });
}
