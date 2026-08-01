"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/orders";

export function useGenerateOrderLink() {
  return useMutation({
    mutationFn: async (input: { productId: string; }): Promise<{ url: string }> => {
      const { data } = await apiClient.post(`${basePath}/link`, input);
      return data;
    },
  });
}
