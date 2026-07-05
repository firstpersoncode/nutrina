"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/lib/list-store";
import type { ProductRow } from "./server";

export type ProductInput = {
  title: string;
  sku?: string;
  template?: string;
  status?: "draft" | "active" | "archived";
  pictures?: string[];
  labels?: string[];
  description?: string;
  content?: Record<string, unknown>;
  metaTitle?: string;
  metaDescription?: string;
  metaTags?: string[];
  relatedProducts?: string[];
  price?: number;
  promoId?: string | null;
};

export const productKeys = {
  all: ["admin", "products"] as const,
  list: (p: ListParams) => ["admin", "products", "list", p] as const,
};

export function useProducts(params: ListParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async (): Promise<Paginated<ProductRow>> => {
      const { data } = await apiClient.get<Paginated<ProductRow>>(
        `/api/admin/products?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput) => {
      const { data } = await apiClient.post<ProductRow>(
        "/api/admin/products",
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<ProductInput>) => {
      const { data } = await apiClient.patch<ProductRow>(
        `/api/admin/products/${id}`,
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
      await apiClient.delete(`/api/admin/products/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.all }),
  });
}
