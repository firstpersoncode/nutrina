"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { refundKeys } from "../../client";

const basePath = "/refunds";

// Approve a refund with a proof image (mirror of useMarkPaid).
export function useRefundRefunded() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      code: string;
      key: string;
      fileName?: string;
      contentType?: string;
    }) => {
      await apiClient.post(`${basePath}/${input.code}/refunded`, {
        key: input.key,
        fileName: input.fileName,
        contentType: input.contentType,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundKeys.all }),
  });
}
