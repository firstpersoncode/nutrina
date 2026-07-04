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
import type { CourierSigninRequestRow } from "./server";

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
        `/api/admin/courier-signin-requests?${listParamsToQuery(params)}`,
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
        `/api/admin/courier-signin-requests/${id}/approve`,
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
      await apiClient.post(`/api/admin/courier-signin-requests/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierSigninRequestKeys.all }),
  });
}
