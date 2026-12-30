import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { APP_CONFIG } from '@/constants/config';
import { storage } from '@/utils/storage';
import type { ApiResponse, RefreshResponseData } from '@/types/api';

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorized: (() => void) | null = null;

export const registerUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = await storage.getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  const response = await axios.post<ApiResponse<RefreshResponseData>>(
    `${APP_CONFIG.API_BASE_URL}${APP_CONFIG.AUTH_PREFIX}/refresh`,
    { refreshToken },
    { timeout: APP_CONFIG.REQUEST_TIMEOUT_MS },
  );

  const accessToken = response.data?.data?.accessToken;
  if (!accessToken) {
    return null;
  }

  await storage.setTokens(accessToken, response.data.data.refreshToken ?? refreshToken);
  return accessToken;
};

export const apiClient: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: APP_CONFIG.REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async config => {
  const token = await storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError<ApiResponse>) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (status !== 401 || !original || original._retry) {
      return Promise.reject(error);
    }

    const url = original.url ?? '';
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/verify-reset-otp') ||
      url.includes('/auth/reset-password') ||
      url.includes('/auth/verify-login-otp') ||
      url.includes('/auth/resend-login-otp') ||
      url.includes('/auth/send-otp') ||
      url.includes('/auth/resend-otp') ||
      url.includes('/auth/verify-otp') ||
      url.includes('/auth/mpin/');

    if (isAuthEndpoint) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (!newToken) {
        await storage.clearSession();
        onUnauthorized?.();
        return Promise.reject(error);
      }

      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch (refreshError) {
      await storage.clearSession();
      onUnauthorized?.();
      return Promise.reject(refreshError);
    }
  },
);

export default apiClient;
