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
import type { BlogRow } from "@/app/(operational-dashboard)/api/repositories/blogs";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
export type {  BlogRow  };

const basePath = "/v1/blogs";

export type BlogInput = {
  title: string;
  slug: string;
  template: string;
  status?: "draft" | "published" | "archived";
  pictures?: string[];
  labels?: string[];
  description?: string;
  content?: Record<string, unknown>;
  metaTitle?: string;
  metaDescription?: string;
  metaTags?: string[];
  translations?: ContentTranslations;
};

export const blogKeys = {
  all: ["admin", "blogs"] as const,
  list: (p: ListParams) => ["admin", "blogs", "list", p] as const,
};

export function useBlogs(params: ListParams) {
  return useQuery({
    queryKey: blogKeys.list(params),
    queryFn: async (): Promise<Paginated<BlogRow>> => {
      const { data } = await apiClient.get<Paginated<BlogRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: BlogInput) => {
      const { data } = await apiClient.post<BlogRow>(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}

export function useUpdateBlog(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<BlogInput>) => {
      const { data } = await apiClient.patch<BlogRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}

export function useDeleteBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}

export function usePublishBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, unpublish }: { id: string; unpublish?: boolean }) => {
      await apiClient.post(
        `${basePath}/${id}/publish${unpublish ? "?unpublish=1" : ""}`,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}
