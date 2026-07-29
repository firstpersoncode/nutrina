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
import type { FeatureRow } from "@/app/(operational-dashboard)/api/repositories/features";
import type { ContentTranslations } from "@/app/(operational-dashboard)/lib/i18n";
import type { FormConfig } from "@/db/schema";
export type {  FeatureRow  };

const basePath = "/v1/features";

export type FeatureInput = {
  title: string;
  slug: string;
  template: string;
  status?: "draft" | "published" | "archived";
  isPrivate?: boolean;
  content?: Record<string, unknown>;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaTags?: string[];
  translations?: ContentTranslations;
  formConfig?: FormConfig;
};

export const featureKeys = {
  all: ["admin", "features"] as const,
  list: (p: ListParams) => ["admin", "features", "list", p] as const,
};

export function useFeatures(params: ListParams) {
  return useQuery({
    queryKey: featureKeys.list(params),
    queryFn: async (): Promise<Paginated<FeatureRow>> => {
      const { data } = await apiClient.get<Paginated<FeatureRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: FeatureInput) => {
      const { data } = await apiClient.post(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: featureKeys.all }),
  });
}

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

export function usePublishFeature() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, unpublish }: { id: string; unpublish?: boolean }) => {
      await apiClient.post(`${basePath}/${id}/publish${unpublish ? "?unpublish=1" : ""}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: featureKeys.all }),
  });
}
