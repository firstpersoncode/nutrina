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
import type { PageRow } from "./server";

export type PageInput = {
  title: string;
  slug: string;
  template: string;
  status?: "draft" | "published" | "archived";
  content?: Record<string, unknown>;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaTags?: string[];
};

export const pageKeys = {
  all: ["admin", "pages"] as const,
  list: (p: ListParams) => ["admin", "pages", "list", p] as const,
};

export function usePages(params: ListParams) {
  return useQuery({
    queryKey: pageKeys.list(params),
    queryFn: async (): Promise<Paginated<PageRow>> => {
      const { data } = await apiClient.get<Paginated<PageRow>>(
        `/api/admin/pages?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreatePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PageInput) => {
      const { data } = await apiClient.post("/api/admin/pages", input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}

export function useUpdatePage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PageInput>) => {
      const { data } = await apiClient.patch(`/api/admin/pages/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}

export function useDeletePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/admin/pages/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}

export function usePublishPage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, unpublish }: { id: string; unpublish?: boolean }) => {
      await apiClient.post(`/api/admin/pages/${id}/publish${unpublish ? "?unpublish=1" : ""}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pageKeys.all }),
  });
}
