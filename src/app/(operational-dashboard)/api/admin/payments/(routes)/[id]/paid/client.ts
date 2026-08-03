"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { paymentKeys } from "../../client";

const basePath = "/payments";

export function useMarkPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      code: string;
      key: string;
      fileName?: string;
      contentType?: string;
    }) => {
      await apiClient.post(`${basePath}/${input.code}/paid`, {
        key: input.key,
        fileName: input.fileName,
        contentType: input.contentType,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}
