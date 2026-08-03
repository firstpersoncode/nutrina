"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import { pmKeys } from "../client";
import type { PaymentMethodRow, PaymentMethodInput } from "../client";

const basePath = "/payment-methods";

export function useUpdatePaymentMethod(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PaymentMethodInput>) => {
      const { data } = await apiClient.patch(`${basePath}/${id}`, input);
      return data as PaymentMethodRow;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`${basePath}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}
