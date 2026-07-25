import axios, { AxiosError, AxiosInstance } from "axios";

export const BASE_URL = "/api/customer/server"

export function createApiServer(): AxiosInstance {
  const instance = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" },
  });
  instance.interceptors.response.use(
    (res) => res,
    (error: AxiosError<{ error?: string }>) => {
      console.log(error)
      const message = error.response?.data?.error ?? error.message ?? "Request error";
      return Promise.reject(new Error(message));
    },
  );
  return instance;
}

export const apiServer = createApiServer();
