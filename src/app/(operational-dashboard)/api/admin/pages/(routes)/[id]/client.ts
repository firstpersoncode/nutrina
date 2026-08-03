"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { pageKeys, type PageInput } from "../client";

const basePath = "/pages";

export function useUpdatePage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PageInput>) => {
      const { data } = await apiClient.patch(`${basePath}/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}

export function useDeletePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}
