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
import type { OtpRequestRow } from "./server";

export interface ApproveResult {
  phone: string;
  code: string;
  message: string;
  waLink: string;
}

export const otpRequestKeys = {
  all: ["admin", "otp-requests"] as const,
  list: (p: ListParams) => ["admin", "otp-requests", "list", p] as const,
};

export function useOtpRequests(params: ListParams) {
  return useQuery({
    queryKey: otpRequestKeys.list(params),
    queryFn: async (): Promise<Paginated<OtpRequestRow>> => {
      const { data } = await apiClient.get<Paginated<OtpRequestRow>>(
        `/api/admin/otp-requests?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: 10000, // poll so new requests appear promptly
  });
}

export function useApproveOtpRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<ApproveResult> => {
      const { data } = await apiClient.post<ApproveResult>(
        `/api/admin/otp-requests/${id}/approve`,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: otpRequestKeys.all }),
  });
}

export function useRejectOtpRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/api/admin/otp-requests/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: otpRequestKeys.all }),
  });
}
