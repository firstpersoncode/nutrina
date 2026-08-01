"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";
import type {
  CourierDelivery,
  DeliveryScreen,
} from "@/app/(delivery-dashboard)/api/courier/deliveries/repositories/deliveries";
export type { CourierDelivery, DeliveryScreen };

const basePath = "/deliveries";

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
