"use client";

import axios, { AxiosError, AxiosInstance } from "axios";

const baseURL = "/api/courier/client";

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
