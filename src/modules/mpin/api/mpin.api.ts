import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type {
  ChangeMpinPayload,
  CreateMpinPayload,
  ForgotMpinPayload,
  MpinEnvelope,
  ResetForgotMpinPayload,
  VerifyForgotMpinOtpPayload,
  VerifyMpinPayload,
} from '@/modules/mpin/types';

const MPIN = '/api/v1/retailer/mpin';
const AUTH_MPIN = '/api/v1/auth/mpin';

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

export const mpinApi = {
  getStatus() {
    return apiClient
      .get<ApiResponse<JsonMap> | JsonMap>(`${MPIN}/status`)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return unwrap<JsonMap>(res as { data: ApiResponse<JsonMap> | JsonMap });
      });
  },

  create(payload: CreateMpinPayload) {
    return apiClient
      .post<MpinEnvelope>(`${MPIN}/create`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return unwrap<JsonMap>(res as { data: ApiResponse<JsonMap> | JsonMap });
      });
  },

  change(payload: ChangeMpinPayload) {
    return apiClient
      .post<MpinEnvelope>(`${MPIN}/change`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return unwrap<JsonMap>(res as { data: ApiResponse<JsonMap> | JsonMap });
      });
  },

  verify(payload: VerifyMpinPayload) {
    return apiClient
      .post<MpinEnvelope>(`${MPIN}/verify`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return unwrap<JsonMap>(res as { data: ApiResponse<JsonMap> | JsonMap });
      });
  },

  forgot(payload: ForgotMpinPayload) {
    return apiClient
      .post<MpinEnvelope>(`${AUTH_MPIN}/forgot`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return res.data as JsonMap;
      });
  },

  verifyForgotOtp(payload: VerifyForgotMpinOtpPayload) {
    return apiClient
      .post<MpinEnvelope>(`${AUTH_MPIN}/verify-otp`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return res.data as JsonMap;
      });
  },

  resetForgot(payload: ResetForgotMpinPayload) {
    return apiClient
      .post<MpinEnvelope>(`${AUTH_MPIN}/reset`, payload)
      .then(res => {
        assertSuccess(res as { data: ApiResponse<unknown> });
        return res.data as JsonMap;
      });
  },
};
