import axios, { AxiosError, isAxiosError } from 'axios';
import type { ApiErrorItem, ApiResponse } from '@/types/api';

export const isRateLimitedError = (error: unknown): boolean => {
  if (isAxiosError(error) && error.response?.status === 429) {
    return true;
  }
  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : '';
  return /too many requests/i.test(message);
};

export const getErrorMessage = (error: unknown, fallback = 'Something went wrong'): string => {
  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  if (isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse>;
    if (!axiosError.response) {
      if (axiosError.code === 'ECONNABORTED') {
        return 'Request timed out. Please try again.';
      }
      return 'Network error. Please check your internet connection.';
    }

    const data = axiosError.response.data;
    if (data?.errors?.length) {
      const first = data.errors.find((item: ApiErrorItem) => item?.message);
      if (first?.message) {
        if (/^required$/i.test(first.message.trim()) && first.field) {
          return `${first.field} is required`;
        }
        return first.message;
      }
    }
    if (data?.message) {
      return data.message;
    }
    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};
