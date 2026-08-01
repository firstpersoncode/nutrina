"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const path = "/integration/google/google-sheets/push-headers";

export interface PushHeadersResult {
  ok: true;
  headers: string[];
  added: number;
}

export function usePushSheetHeaders() {
  return useMutation({
    mutationFn: async (input: { sheetUrl: string; headers: string[] }): Promise<PushHeadersResult> => {
      const { data } = await apiClient.post(path, input);
      return data;
    },
  });
}
