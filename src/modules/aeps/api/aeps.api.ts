import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';

const AEPS = '/api/v1/aeps';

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

const asObject = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

/** Keep wrapper fields (referenceKey) that InstantPay/PayTrue put beside `data`. */
const unwrapEnvelope = (response: { data: ApiResponse<JsonMap> | JsonMap }): JsonMap => {
  const body = asObject(response.data) || {};
  const inner = unwrap<JsonMap | string>(response);
  if (typeof inner === 'string') {
    return { ...body, data: inner, referenceKey: inner };
  }
  const innerObj = asObject(inner);
  return {
    ...body,
    ...(innerObj || {}),
    data: innerObj || inner,
  };
};

const assertSuccess = (response: { data: ApiResponse<unknown> }) => {
  if (response.data && typeof response.data === 'object' && 'success' in response.data) {
    if (response.data.success === false) {
      throw new Error(response.data.message || 'Request failed');
    }
  }
};

export const aepsApi = {
  login(payload: JsonMap) {
    return apiClient.post<ApiResponse<JsonMap>>(`${AEPS}/login`, payload).then(res => {
      assertSuccess(res);
      return unwrapEnvelope(res);
    });
  },

  cashWithdrawal(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/cash-withdrawal`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  balanceEnquiry(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/balance-enquiry`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  miniStatement(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/mini-statement`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  cashDeposit(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/cash-deposit`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  aadhaarPay(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/aadhaar-pay`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  transactionOtp(payload: JsonMap) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/transaction-otp`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  banks() {
    return apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(`${AEPS}/banks`).then(res => {
      assertSuccess(res);
      return unwrap<JsonMap | JsonMap[]>(res);
    });
  },

  transactionStatus(payload: {
    transactionDate: string;
    externalRef: string;
    source?: 'ORDER';
  }) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${AEPS}/transaction-status`, payload)
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  listLedger(params?: Record<string, string | number | undefined>) {
    const query: Record<string, string> = {};
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      query[key] = String(value);
    });
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${AEPS}/ledger`, { params: query })
      .then(res => {
        assertSuccess(res);
        const body = asObject(res.data);
        if (body) {
          return body;
        }
        if (Array.isArray(res.data)) {
          return { records: res.data } as JsonMap;
        }
        return unwrap<JsonMap | JsonMap[]>(res);
      });
  },

  getLedgerEntry(referenceId: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(
        `${AEPS}/ledger/${encodeURIComponent(referenceId)}`,
      )
      .then(res => {
        assertSuccess(res);
        return unwrap<JsonMap>(res);
      });
  },

  health() {
    return apiClient.get<ApiResponse<JsonMap>>(`${AEPS}/health`).then(res => {
      assertSuccess(res);
      return unwrapEnvelope(res);
    });
  },
};
