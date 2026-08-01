"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(delivery-dashboard)/lib/api-client";

const basePath = "/couriers/location";

export function useRecordLocation() {
  return useMutation({
    mutationFn: async (input: {
      lat: number;
      lng: number;
      province?: string;
      city?: string;
    }) => {
      await apiClient.post(basePath, input);
    },
  });
}
