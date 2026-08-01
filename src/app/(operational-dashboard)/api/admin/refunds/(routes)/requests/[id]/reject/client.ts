"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { refundRequestKeys } from "../../client";

const basePath = "/refunds/requests";

export function useRejectRefundRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/reject`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundRequestKeys.all }),
  });
}
