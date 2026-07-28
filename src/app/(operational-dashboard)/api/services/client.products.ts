"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { ProductRow } from "@/app/(operational-dashboard)/api/repositories/products";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
export type {  ProductRow  };

const basePath = "/v1/products";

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
  translations?: ContentTranslations;
};

export const productKeys = {
  all: ["admin", "products"] as const,
  list: (p: ListParams) => ["admin", "products", "list", p] as const,
  detail: (code: string) => ["admin", "products", "detail", code] as const,
};

export function useProducts(params: ListParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async (): Promise<Paginated<ProductRow>> => {
      const { data } = await apiClient.get<Paginated<ProductRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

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

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput) => {
      const { data } = await apiClient.post<ProductRow>(
        basePath,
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
