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
import type { BlogRow } from "./server";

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
        `/api/admin/blogs?${listParamsToQuery(params)}`,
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
      const { data } = await apiClient.post<BlogRow>("/api/admin/blogs", input);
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
        `/api/admin/blogs/${id}`,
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
      await apiClient.delete(`/api/admin/blogs/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}

export function usePublishBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, unpublish }: { id: string; unpublish?: boolean }) => {
      await apiClient.post(
        `/api/admin/blogs/${id}/publish${unpublish ? "?unpublish=1" : ""}`,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: blogKeys.all }),
  });
}
