"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { courierKeys, type CourierRow } from "../client";
export type { CourierRow };

const basePath = "/couriers";

export function useUpdateCourier(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name?: string; phone?: string }) => {
      const { data } = await apiClient.patch<CourierRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}

export function useDeleteCourier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courierKeys.all }),
  });
}
