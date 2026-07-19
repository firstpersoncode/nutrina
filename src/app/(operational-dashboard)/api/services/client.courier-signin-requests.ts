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
import type { CourierSigninRequestRow } from "@/app/(operational-dashboard)/api/repositories/courier-signin-requests";
export type {  CourierSigninRequestRow  };

const basePath = "/v1/courier-signin-requests";

export interface ApproveResult {
  phone: string;
  code: string;
  message: string;
  waLink: string;
}

export const courierSigninRequestKeys = {
  all: ["admin", "courier-signin-requests"] as const,
  list: (p: ListParams) => ["admin", "courier-signin-requests", "list", p] as const,
};

export function useCourierSigninRequests(params: ListParams) {
  return useQuery({
    queryKey: courierSigninRequestKeys.list(params),
    queryFn: async (): Promise<Paginated<CourierSigninRequestRow>> => {
      const { data } = await apiClient.get<Paginated<CourierSigninRequestRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 10000, // poll so new requests appear promptly
  });
}

export function useApproveCourierSigninRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<ApproveResult> => {
      const { data } = await apiClient.post<ApproveResult>(
        `${basePath}/${id}/approve`,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierSigninRequestKeys.all }),
  });
}

export function useRejectCourierSigninRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierSigninRequestKeys.all }),
  });
}
