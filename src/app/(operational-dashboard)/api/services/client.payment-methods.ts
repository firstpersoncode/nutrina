"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/payment-methods";

export interface PaymentMethodRow {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  note: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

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
