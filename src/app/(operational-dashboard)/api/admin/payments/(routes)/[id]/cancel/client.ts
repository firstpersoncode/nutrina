"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { paymentKeys } from "../../client";

const basePath = "/payments";

export function useCancelPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/cancel`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}
