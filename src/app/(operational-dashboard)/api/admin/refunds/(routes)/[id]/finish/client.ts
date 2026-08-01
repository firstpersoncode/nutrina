"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { refundKeys } from "../../client";

const basePath = "/refunds";

export function useFinishRefund() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/finish`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: refundKeys.all }),
  });
}
