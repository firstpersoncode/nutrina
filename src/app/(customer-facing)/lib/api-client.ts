"use client";

import axios, { AxiosError, AxiosInstance } from "axios";

export const BASE_URL = "/api/customer/client"

export function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: BASE_URL,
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
