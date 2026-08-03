"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { deliveryKeys } from "../client";

const basePath = "/deliveries";

export interface DeliveryDetail {
  id: string;
  orderId: string;
  status: string;
  deliveryAddress: string;
  lat: number | null;
  lng: number | null;
  scheduledAt: string | null;
  preparedAt: string | null;
  pickedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  finishedAt: string | null;
  courier: { name: string; phone: string } | null;
  courierLocation: {
    lat: number;
    lng: number;
    province: string | null;
    city: string | null;
  } | null;
  order: { id: string; customer: { name: string; phone: string } | null } | null;
}

export function useDelivery(id: string | null) {
  return useQuery({
    queryKey: deliveryKeys.detail(id ?? ""),
    enabled: !!id,
    queryFn: async (): Promise<DeliveryDetail> => {
      const { data } = await apiClient.get<DeliveryDetail>(
        `${basePath}/${id}`,
      );
      return data;
    },
  });
}
