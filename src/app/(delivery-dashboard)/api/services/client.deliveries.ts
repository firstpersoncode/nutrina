"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";
import type {
  CourierDelivery,
  DeliveryScreen,
} from "@/app/(delivery-dashboard)/api/repositories/deliveries";
export type { CourierDelivery, DeliveryScreen };

const basePath = "/v1/deliveries";

export const courierDeliveryKeys = {
  screen: ["courier", "deliveries", "screen"] as const,
};

export function useDeliveryScreen(initial?: DeliveryScreen) {
  return useQuery({
    queryKey: courierDeliveryKeys.screen,
    queryFn: async (): Promise<DeliveryScreen> => {
      const { data } = await apiClient.get<DeliveryScreen>(basePath);
      return data;
    },
    initialData: initial,
    refetchInterval: 15000,
  });
}

export function usePickDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/pick`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierDeliveryKeys.screen }),
  });
}

export function useDeliverDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/deliver`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierDeliveryKeys.screen }),
  });
}
