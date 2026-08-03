"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";
import { courierAuthKeys, type CourierMe } from "../client";

const basePath = "/couriers/auth/verify";

export function useVerifyCourierOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { phone: string; code: string }) => {
      const { data } = await apiClient.post<CourierMe>(basePath, input);
      return data;
    },
    onSuccess: (data) => {
      qc.setQueryData(courierAuthKeys.me, data);
    },
  });
}
