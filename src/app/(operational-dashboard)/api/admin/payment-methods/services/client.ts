"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/api/api-client";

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
      const { data } = await apiClient.get<PaymentMethodRow[]>("/api/admin/payment-methods");
      return data;
    },
    initialData: initial,
  });
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: PaymentMethodInput) => {
      const { data } = await apiClient.post("/api/admin/payment-methods", input);
      return data as PaymentMethodRow;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}

export function useUpdatePaymentMethod(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<PaymentMethodInput>) => {
      const { data } = await apiClient.patch(`/api/admin/payment-methods/${id}`, input);
      return data as PaymentMethodRow;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/admin/payment-methods/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: pmKeys.all }),
  });
}
