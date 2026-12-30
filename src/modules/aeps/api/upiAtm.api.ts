import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';

export type JsonMap = Record<string, unknown>;

const BASE = '/api/v1/upi-atm';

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

export interface GenerateQrPayload {
  latitude: string;
  longitude: string;
  customerMobile: string;
  amount: string | number;
  externalRef: string;
  serviceId: string;
}

export interface UpiAtmStatusParams {
  /** Platform referenceId used in path: /upi-atm/status/{referenceId} */
  referenceId: string;
  /** Required query param for status API */
  serviceId: string;
  signal?: AbortSignal;
}

export interface UpiAtmHistoryParams {
  page?: number;
  limit?: number;
  status?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  signal?: AbortSignal;
}

export const upiAtmApi = {
  generateQr(payload: GenerateQrPayload & JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${BASE}/generate-qr`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  /**
   * Poll transaction status while QR payment is in progress.
   * GET /api/v1/upi-atm/status/{referenceId}?serviceId=...
   */
  async getStatus(params: UpiAtmStatusParams): Promise<JsonMap> {
    const { referenceId, serviceId, signal } = params;
    const id = referenceId?.trim();
    if (!id) {
      throw new Error('referenceId is required for status check');
    }
    if (!serviceId?.trim()) {
      throw new Error('serviceId is required for status check');
    }
    const res = await apiClient.get<ApiResponse<JsonMap>>(
      `${BASE}/status/${encodeURIComponent(id)}`,
      {
        params: { serviceId },
        signal,
      },
    );
    assertSuccess(res);
    return unwrap<JsonMap>(res);
  },

  getHistory(params: UpiAtmHistoryParams = {}) {
    const { signal, ...query } = params;
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${BASE}/history`, {
        params: {
          page: query.page ?? 1,
          limit: query.limit ?? 100,
          ...(query.status && query.status !== 'ALL'
            ? { status: query.status }
            : {}),
          ...(query.fromDate ? { fromDate: query.fromDate } : {}),
          ...(query.toDate ? { toDate: query.toDate } : {}),
          ...(query.search ? { search: query.search } : {}),
        },
        signal,
      })
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },
};
