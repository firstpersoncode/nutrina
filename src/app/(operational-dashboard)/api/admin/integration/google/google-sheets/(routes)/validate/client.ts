"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const path = "/integration/google/google-sheets/validate";

export interface SheetValidateResult {
  spreadsheetId: string;
  gid: string;
  sheetTitle: string;
}

export function useValidateSheet() {
  return useMutation({
    mutationFn: async (sheetUrl: string): Promise<SheetValidateResult> => {
      const { data } = await apiClient.post(path, { sheetUrl });
      return data;
    },
  });
}
