import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';

const BIOMETRIC = '/api/v1/retailer/biometric';

export type JsonMap = Record<string, unknown>;

const unwrap = <T>(response: { data: ApiResponse<T> | T }): T => {
  const body = response.data as ApiResponse<T> & T;
  if (
    body &&
    typeof body === 'object' &&
    'data' in body &&
    (body as ApiResponse<T>).data !== undefined
  ) {
    return (body as ApiResponse<T>).data as T;
  }
  return body as T;
};

const assertSuccess = (response: { data: ApiResponse<unknown> }) => {
  if (
    response.data &&
    typeof response.data === 'object' &&
    'success' in response.data &&
    response.data.success === false
  ) {
    throw new Error(response.data.message || 'Request failed');
  }
};

export const biometricApi = {
  getStatus() {
    return apiClient
      .get<ApiResponse<JsonMap> | JsonMap>(`${BIOMETRIC}/status`)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return unwrap<JsonMap>(res as { data: ApiResponse<JsonMap> | JsonMap });
      });
  },
};
