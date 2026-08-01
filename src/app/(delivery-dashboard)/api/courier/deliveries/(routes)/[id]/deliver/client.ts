"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";
import { courierDeliveryKeys } from "../../client";

const basePath = "/deliveries";

export function useDeliverDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/deliver`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierDeliveryKeys.screen }),
  });
}
