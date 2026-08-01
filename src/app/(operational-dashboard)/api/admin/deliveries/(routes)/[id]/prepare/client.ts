"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { deliveryKeys } from "../../client";

const basePath = "/deliveries";

export function usePrepareDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/prepare`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: deliveryKeys.all }),
  });
}
