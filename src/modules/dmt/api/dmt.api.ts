import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import { isKycProceedMessage } from '@/modules/dmt/utils/remitterFlow';

const DMT = '/api/v1/dmt';
const KYC = '/api/v1/kyc';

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
    'success' in response.data
  ) {
    if (response.data.success === false) {
      throw new Error(response.data.message || 'Request failed');
    }
  }
};

export const dmtApi = {
  /** Backend decides remitter state — do not invent routing here. */
  checkRemitter(mobile: string) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/remitter/check`, { mobile })
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  getRemitterProfile(mobile: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(`${DMT}/remitter/${encodeURIComponent(mobile)}`)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  getPidOptions(mobile: string) {
    return apiClient
      .get<ApiResponse<JsonMap | string>>(
        `${DMT}/remitter/${encodeURIComponent(mobile)}/pid-options`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | string>(res);
      });
  },

  /** eKYC biometric submission — referenceKey must come from backend. */
  submitEkyc(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/remitter/ekyc`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  registerRemitter(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/remitter/register`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  sendRemitterOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/remitter/send-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyRemitterOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/remitter/verify-otp`, payload)
      .then(res => {
        const body = res.data as ApiResponse<JsonMap> & JsonMap;
        const nested =
          body && typeof body === 'object' && body.data && typeof body.data === 'object'
            ? (body.data as JsonMap)
            : null;
        const message =
          (typeof body?.message === 'string' && body.message) ||
          (typeof nested?.message === 'string' && nested.message) ||
          '';
        // Backend may return success:false while OTP is valid and KYC is next.
        if (body && body.success === false && !isKycProceedMessage(message)) {
          throw new Error(message || 'OTP verification failed');
        }
        const unwrapped = unwrap<JsonMap>(res);
        if (unwrapped && typeof unwrapped === 'object' && !Array.isArray(unwrapped)) {
          return {
            ...unwrapped,
            message:
              (typeof unwrapped.message === 'string' && unwrapped.message) ||
              message,
          };
        }
        return { message } as JsonMap;
      })
      .catch((error: unknown) => {
        const axiosError = error as {
          response?: { data?: ApiResponse<JsonMap> & JsonMap };
        };
        const data = axiosError.response?.data;
        const nested =
          data && typeof data === 'object' && data.data && typeof data.data === 'object'
            ? (data.data as JsonMap)
            : null;
        const fallbackMessage =
          (typeof data?.message === 'string' && data.message) ||
          (typeof nested?.message === 'string' && nested.message) ||
          '';
        if (isKycProceedMessage(fallbackMessage)) {
          if (nested) {
            return { ...nested, message: fallbackMessage };
          }
          if (data && typeof data === 'object') {
            return { ...data, message: fallbackMessage };
          }
          return { message: fallbackMessage } as JsonMap;
        }
        throw error;
      });
  },

  listBeneficiaries(senderMobile: string) {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${DMT}/beneficiaries`, {
        params: { senderMobile },
      })
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },

  addBeneficiary(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/beneficiary/add`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyBeneficiary(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/beneficiary/verify`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  deleteBeneficiary(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/beneficiary/delete`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyBankAccount(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/bank-account/verify`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listBanks() {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${DMT}/banks`)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },

  generateTransferOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/transaction/generate-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyTransferOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/transaction/verify-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  transferImps(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/transfer/imps`, payload)
      .then(res => {
        assertSuccess(res);
        // Keep root success/message/wallet + nested data for receipt
        const body = (res.data || {}) as unknown as JsonMap;
        const nested = unwrap<JsonMap>(res);
        if (
          nested &&
          typeof nested === 'object' &&
          !Array.isArray(nested) &&
          nested !== body
        ) {
          return { ...body, ...nested, data: nested };
        }
        return body;
      });
  },

  transferNeft(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${DMT}/transfer/neft`, payload)
      .then(res => {
        assertSuccess(res);
        const body = (res.data || {}) as unknown as JsonMap;
        const nested = unwrap<JsonMap>(res);
        if (
          nested &&
          typeof nested === 'object' &&
          !Array.isArray(nested) &&
          nested !== body
        ) {
          return { ...body, ...nested, data: nested };
        }
        return body;
      });
  },

  getTransactionStatus(idOrReference: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${DMT}/transaction/status/${encodeURIComponent(idOrReference)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    return apiClient
      .get<ApiResponse<JsonMap>>(`${DMT}/transactions`, {
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
          ...(params?.status ? { status: params.status } : {}),
        },
      })
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  getReceipt(reference: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(`${DMT}/receipt/${encodeURIComponent(reference)}`)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },
};

export const kycApi = {
  getKyc() {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${KYC}/`)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },
};
