"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/integrations/sheets";

export interface SheetValidateResult {
  spreadsheetId: string;
  gid: string;
  sheetTitle: string;
}

export function useValidateSheet() {
  return useMutation({
    mutationFn: async (sheetUrl: string): Promise<SheetValidateResult> => {
      const { data } = await apiClient.post(`${basePath}/validate`, { sheetUrl });
      return data;
    },
  });
}

export interface PushHeadersResult {
  ok: true;
  headers: string[];
  added: number;
}

export function usePushSheetHeaders() {
  return useMutation({
    mutationFn: async (input: { sheetUrl: string; headers: string[] }): Promise<PushHeadersResult> => {
      const { data } = await apiClient.post(`${basePath}/push-headers`, input);
      return data;
    },
  });
}
