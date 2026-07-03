"use client";

import axios, { AxiosError, AxiosInstance } from "axios";
import { publicEnv } from "@/app/(operational-dashboard)/lib/env";

/** Operational-dashboard browser API client (module-owned). */
export function createApiClient(baseURL = publicEnv.appUrl): AxiosInstance {
  const instance = axios.create({
    baseURL,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });
  instance.interceptors.response.use(
    (res) => res,
    (error: AxiosError<{ error?: string }>) => {
      const message = error.response?.data?.error ?? error.message ?? "Request error";
      return Promise.reject(new Error(message));
    },
  );
  return instance;
}

export const apiClient = createApiClient();
