"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { Paginated } from "@/app/(operational-dashboard)/lib/http";
import {
  listParamsToQuery,
  type ListParams,
} from "@/app/(operational-dashboard)/stores/list-store";
import type { DeliveryListRow } from "@/app/(operational-dashboard)/api/repositories/deliveries";
export type {  DeliveryListRow  };

const basePath = "/v1/deliveries";

export type DeliveryCreateInput = {
  orderCode: string;
  deliveryDate: string; // YYYY-MM-DD; time-of-day derived from the order
};

export const deliveryKeys = {
  all: ["admin", "deliveries"] as const,
  list: (p: ListParams) => ["admin", "deliveries", "list", p] as const,
  detail: (id: string) => ["admin", "deliveries", "detail", id] as const,
};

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

export function useDeliveries(params: ListParams) {
  return useQuery({
    queryKey: deliveryKeys.list(params),
    queryFn: async (): Promise<Paginated<DeliveryListRow>> => {
      const { data } = await apiClient.get<Paginated<DeliveryListRow>>(
        `${basePath}?${listParamsToQuery(params)}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: DeliveryCreateInput) => {
      const { data } = await apiClient.post(basePath, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: deliveryKeys.all }),
  });
}

function useDeliveryAction(action: "prepare" | "cancel" | "finish") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`${basePath}/${id}/${action}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: deliveryKeys.all }),
  });
}

export const usePrepareDelivery = () => useDeliveryAction("prepare");
export const useCancelDelivery = () => useDeliveryAction("cancel");
export const useFinishDelivery = () => useDeliveryAction("finish");
