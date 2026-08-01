"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";

const basePath = "/couriers/auth/request";

export function useRequestCourierOtp() {
  return useMutation({
    mutationFn: async (phone: string) => {
      await apiClient.post(basePath, { phone });
    },
  });
}
