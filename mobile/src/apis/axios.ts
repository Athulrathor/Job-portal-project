import axios, { AxiosError } from "axios";
import { API_ENDPOINTS } from "./endpoint";
import { FailedRequest, RetryableRequest } from "./types";
// import { authService } from "./services/auth.service";

const baseURL = process.env.EXPO_PUBLIC_API_URL;

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshApi = axios.create({
  baseURL,
  withCredentials: true,
});

let accessToken: string | null = null;

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

const processQueue = (error: unknown, token?: string): void => {
  failedQueue.forEach((request) => {
    if (error) {
      request.reject(error);
    } else if (token) {
      request.resolve(token);
    } else {
      request.reject(new Error("Token refresh failed"));
    }
  });

  failedQueue = [];
};

api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return config;
  },
  (error: unknown) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequest | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes(API_ENDPOINTS.AUTH.REFRESH) ||
      originalRequest.url?.includes(API_ENDPOINTS.AUTH.REQUEST_OTP) ||
      originalRequest.url?.includes(API_ENDPOINTS.AUTH.VERIFY_OTP)
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.set("Authorization", `Bearer ${token}`);

        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await refreshApi.post(
        API_ENDPOINTS.AUTH.REFRESH,
        {},
        {
          withCredentials: true,
        },
      );

      try {
        const response = await api.get("/health");
        console.log("CONNECTED:", response.data);
      } catch (error) {
        console.log("NETWORK TEST:", error);
      }

      // const response = await authService.refreshToken();

      const newToken: string = response.data.accessToken;

      setAccessToken(newToken);
      processQueue(null, newToken);

      originalRequest.headers.set("Authorization", `Bearer ${newToken}`);

      return api(originalRequest);
    } catch (refreshError: unknown) {
      processQueue(refreshError);
      setAccessToken(null);

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
