"use client";

import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/app/(operational-dashboard)/lib/api-client";

const basePath = "/v1/uploads";

export interface PresignResult {
  uploadUrl: string;
  publicUrl: string;
  key: string;
}

export interface PresignInput {
  fileName: string;
  contentType: string;
  folder?: string;
}

export function usePresignUpload() {
  return useMutation({
    mutationFn: async (input: PresignInput): Promise<PresignResult> => {
      const { data } = await apiClient.post<PresignResult>(
        `${basePath}/presign`,
        input,
      );
      return data;
    },
  });
}

export interface UploadResult {
  url: string;
  key: string;
}

export function useUploadFile() {
  return useMutation({
    mutationFn: async (input: {
      file: File;
      folder?: string;
    }): Promise<UploadResult> => {
      const form = new FormData();
      form.append("file", input.file);
      form.append("folder", input.folder ?? "uploads");
      const { data } = await apiClient.post<UploadResult>(basePath, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
  });
}

export async function putToStorage(
  uploadUrl: string,
  file: File,
): Promise<void> {
  const put = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!put.ok) throw new Error("Upload to storage failed");
}
