"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";
import type { PaymentMethodRow } from "@/app/(operational-dashboard)/api/admin/payment-methods/repositories/payment-methods";
export type { PaymentMethodRow };

const basePath = "/payment-methods";

export type PaymentMethodInput = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  note?: string;
  isActive?: boolean;
  sortOrder?: number;
};

export const pmKeys = { all: ["admin", "payment-methods"] as const };

export function usePaymentMethods(initial?: PaymentMethodRow[]) {
  return useQuery({
    queryKey: pmKeys.all,
    queryFn: async (): Promise<PaymentMethodRow[]> => {
      const { data } = await apiClient.get<PaymentMethodRow[]>(basePath);
      return data;
    },
    initialData: initial,
  });
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PaymentMethodInput) => {
      const { data } = await apiClient.post(basePath, input);
      return data as PaymentMethodRow;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}
