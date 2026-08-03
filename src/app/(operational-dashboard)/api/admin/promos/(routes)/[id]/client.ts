"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { PromoRow } from "@/app/(operational-dashboard)/api/admin/promos/repositories/promos";
import { promoKeys, type PromoInput } from "../client";

const basePath = "/promos";

export function useUpdatePromo(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PromoInput>) => {
      const { data } = await apiClient.patch<PromoRow>(
        `${basePath}/${id}`,
        input,
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}

export function useDeletePromo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: promoKeys.all }),
  });
}
