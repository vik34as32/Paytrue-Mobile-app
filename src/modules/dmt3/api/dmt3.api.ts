import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';

const dmt3 = '/api/v1/dmt3';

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

const mergeEnvelope = (res: { data: ApiResponse<JsonMap> }): JsonMap => {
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
};

export const dmt3Api = {
  getRemitter(mobile: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${dmt3}/remitter/${encodeURIComponent(mobile)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  registerRemitter(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/remitter/register`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  resendRemitterOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/remitter/resend-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyRemitterOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/remitter/verify-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listBeneficiaries(params?: {
    remitterMobile?: string;
    remitterId?: string;
    page?: number;
    limit?: number;
  }) {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${dmt3}/beneficiaries`, {
        params: {
          ...(params?.remitterMobile
            ? { remitterMobile: params.remitterMobile, senderMobile: params.remitterMobile }
            : {}),
          ...(params?.remitterId ? { remitterId: params.remitterId } : {}),
          page: params?.page ?? 1,
          limit: params?.limit ?? 50,
        },
      })
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },

  getBeneficiary(id: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${dmt3}/beneficiary/${encodeURIComponent(id)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listBanks() {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>('/api/v1/dmt/banks')
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },

  addBeneficiary(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/beneficiary`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  verifyBeneficiary(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/beneficiary/verify`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  deleteBeneficiary(id: string) {
    return apiClient
      .delete<ApiResponse<JsonMap>>(
        `${dmt3}/beneficiary/${encodeURIComponent(id)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  commissionPreview(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/commission/preview`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  payoutImps(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/payout/imps`, payload)
      .then(mergeEnvelope);
  },

  payoutNeft(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/payout/neft`, payload)
      .then(mergeEnvelope);
  },

  payoutRtgs(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${dmt3}/payout/rtgs`, payload)
      .then(mergeEnvelope);
  },

  getTransactionStatus(reference: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${dmt3}/transaction/status/${encodeURIComponent(reference)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listTransactions(params?: Record<string, string | number | undefined>) {
    const query: Record<string, string | number> = {
      page: Number(params?.page ?? 1),
      limit: Number(params?.limit ?? 20),
    };
    for (const key of [
      'status',
      'mode',
      'transferMode',
      'startDate',
      'endDate',
      'transactionId',
      'reference',
    ] as const) {
      const value = params?.[key];
      if (value !== undefined && value !== '') {
        query[key] = value;
      }
    }
    return apiClient
      .get<ApiResponse<JsonMap>>(`${dmt3}/transactions`, { params: query })
      .then(mergeEnvelope);
  },

  getReceipt(reference: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${dmt3}/receipt/${encodeURIComponent(reference)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  getTransaction(id: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${dmt3}/transactions/${encodeURIComponent(id)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  enquireTransaction(id: string) {
    return apiClient
      .post<ApiResponse<JsonMap>>(
        `${dmt3}/transactions/${encodeURIComponent(id)}/enquiry`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  adminListTransactions(params?: Record<string, string | number | undefined>) {
    const query: Record<string, string | number> = {
      page: Number(params?.page ?? 1),
      limit: Number(params?.limit ?? 20),
    };
    for (const key of [
      'status',
      'mode',
      'transferMode',
      'startDate',
      'endDate',
      'transactionId',
      'reference',
      'retailerId',
      'mobile',
      'search',
    ] as const) {
      const value = params?.[key];
      if (value !== undefined && value !== '') {
        query[key] = value;
      }
    }
    return apiClient
      .get<ApiResponse<JsonMap>>(`${dmt3}/admin/transactions`, {
        params: query,
      })
      .then(mergeEnvelope);
  },

  adminEnquireTransaction(id: string) {
    return apiClient
      .post<ApiResponse<JsonMap>>(
        `${dmt3}/admin/transactions/${encodeURIComponent(id)}/enquiry`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  adminFinzengBalance() {
    return apiClient
      .get<ApiResponse<JsonMap>>(`${dmt3}/admin/finzeng/balance`)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  getLedger(params?: Record<string, string | number | undefined>) {
    const query: Record<string, string | number> = {
      page: Number(params?.page ?? 1),
      limit: Number(params?.limit ?? 20),
    };
    for (const key of [
      'status',
      'mode',
      'transferMode',
      'startDate',
      'endDate',
      'transactionId',
      'reference',
      'retailerId',
    ] as const) {
      const value = params?.[key];
      if (value !== undefined && value !== '') {
        query[key] = value;
      }
    }
    return apiClient
      .get<ApiResponse<JsonMap>>(`${dmt3}/ledger`, { params: query })
      .then(mergeEnvelope);
  },
};
