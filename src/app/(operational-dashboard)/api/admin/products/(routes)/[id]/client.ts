"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { productKeys, type ProductInput, type ProductRow } from "../client";

const basePath = "/products";

export function useProduct(code: string | null) {
  return useQuery({
    queryKey: productKeys.detail(code ?? ""),
    enabled: !!code,
    retry: false,
    queryFn: async (): Promise<ProductRow> => {
      const { data } = await apiClient.get<ProductRow>(
        `${basePath}/${encodeURIComponent(code!)}`,
      );
      return data;
    },
  });
}

export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<ProductInput>) => {
      const { data } = await apiClient.patch<ProductRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}
