"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { refundRequestKeys } from "../../client";

const basePath = "/refunds/requests";

export interface ApproveResult {
  phone: string;
  code: string;
  message: string;
  waLink: string;
}

export function useApproveRefundRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<ApproveResult> => {
      const { data } = await apiClient.post<ApproveResult>(
        `${basePath}/${id}/approve`,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundRequestKeys.all }),
  });
}
