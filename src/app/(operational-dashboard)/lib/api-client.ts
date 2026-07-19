"use client";

import axios, { AxiosError, AxiosInstance } from "axios";

/** Operational-dashboard browser API client (module-owned). */
// Same-origin API calls — a relative base avoids any dependency on
// NEXT_PUBLIC_APP_URL (a scheme-less value there would make the browser
// resolve requests relative to the current page path).

const baseURL = "/api/admin/client";
export function createApiClient(): AxiosInstance {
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
