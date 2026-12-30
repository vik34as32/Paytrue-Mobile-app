import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import { getErrorMessage } from '@/utils/error';
import type {
  PaginatedList,
  TransferPayload,
  WalletTransferHistoryItem,
  WalletTransferParty,
  WalletTransferResult,
  WalletTransferRole,
  WalletTransferUser,
} from '@/modules/walletTransfer/types';

const BASE = '/api/v1/wallet-transfer';

type JsonMap = Record<string, unknown>;

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const str = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return '';
};

const num = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value.replace(/,/g, ''));
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return 0;
};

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

const paginationOf = (response: { data?: unknown }): {
  page: number;
  limit: number;
  total: number;
} => {
  const body = asRecord(response.data);
  const pagination = asRecord(body?.pagination);
  return {
    page: num(pagination?.page, 1) || 1,
    limit: num(pagination?.limit, 20) || 20,
    total: num(pagination?.total, 0),
  };
};

const asList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  for (const key of ['users', 'items', 'data', 'list', 'records']) {
    if (Array.isArray(root[key])) {
      return root[key] as unknown[];
    }
  }
  return [];
};

const mapParty = (raw: unknown): WalletTransferParty | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = str(row.id, row.userId);
  if (!id) {
    return null;
  }
  const name =
    str(row.name, row.fullName) ||
    [str(row.firstName), str(row.lastName)].filter(Boolean).join(' ') ||
    'User';
  return {
    id,
    name,
    mobile: str(row.mobile, row.phone),
    userCode: str(row.userCode, row.code),
    role: str(row.role, row.userType),
  };
};

const mapUser = (raw: unknown): WalletTransferUser | null => {
  const party = mapParty(raw);
  const row = asRecord(raw);
  if (!party || !row) {
    return null;
  }
  return {
    ...party,
    userId: str(row.userId, party.id),
    status: str(row.status, 'ACTIVE'),
    walletBalance: num(row.availableBalance, row.walletBalance, row.balance),
  };
};

const mapHistory = (raw: unknown): WalletTransferHistoryItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = str(row.id, row.transferId, row.transactionId);
  if (!id) {
    return null;
  }
  const direction = str(row.direction).toUpperCase() === 'CREDIT' ? 'CREDIT' : 'DEBIT';
  return {
    id,
    transactionId: str(row.transactionId, row.reference, id),
    amount: num(row.amount),
    status: str(row.status, 'SUCCESS'),
    remarks: str(row.remarks, row.description),
    direction,
    createdAt: str(row.createdAt),
    sender: mapParty(row.sender),
    receiver: mapParty(row.receiver),
  };
};

const toPage = <T>(
  items: T[],
  pagination: { page: number; limit: number; total: number },
): PaginatedList<T> => ({
  items,
  page: pagination.page,
  limit: pagination.limit,
  total: pagination.total,
  hasMore: pagination.page * pagination.limit < pagination.total,
});

export const walletTransferApi = {
  listUsers(params: {
    role?: WalletTransferRole;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${BASE}/users`, {
        params: {
          ...(params.role ? { role: params.role } : {}),
          ...(params.search ? { search: params.search } : {}),
          page: params.page ?? 1,
          limit: params.limit ?? 20,
          status: 'ACTIVE',
        },
      })
      .then(res => {
        assertSuccess(res);
        const users = asList(unwrap(res))
          .map(mapUser)
          .filter((item): item is WalletTransferUser => Boolean(item));
        return toPage(users, paginationOf(res));
      })
      .catch(error => {
        throw new Error(getErrorMessage(error, 'Unable to load retailers'));
      });
  },

  history(params: { search?: string; page?: number; limit?: number }) {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${BASE}/history`, {
        params: {
          ...(params.search ? { search: params.search } : {}),
          page: params.page ?? 1,
          limit: params.limit ?? 20,
        },
      })
      .then(res => {
        assertSuccess(res);
        const items = asList(unwrap(res))
          .map(mapHistory)
          .filter((item): item is WalletTransferHistoryItem => Boolean(item));
        return toPage(items, paginationOf(res));
      })
      .catch(error => {
        throw new Error(getErrorMessage(error, 'Unable to load transfer history'));
      });
  },

  transfer(payload: TransferPayload) {
    return apiClient
      .post<ApiResponse<JsonMap>>(
        `${BASE}`,
        {
          receiverId: payload.receiverId,
          amount: payload.amount,
          remarks: payload.remarks || 'Balance transfer',
          mpin: payload.mpin,
          idempotencyKey: payload.idempotencyKey,
        },
        {
          headers: { 'Idempotency-Key': payload.idempotencyKey },
        },
      )
      .then(res => {
        assertSuccess(res);
        const row = asRecord(unwrap(res)) || {};
        const result: WalletTransferResult = {
          transactionId: str(row.transactionId, row.reference, row.transferId),
          transferId: str(row.transferId, row.id),
          receiverId: str(row.receiverId),
          amount: num(row.amount, payload.amount),
          status: str(row.status, 'SUCCESS'),
          remarks: str(row.remarks, payload.remarks),
          duplicate: Boolean(row.duplicate),
        };
        return result;
      })
      .catch(error => {
        throw new Error(getErrorMessage(error, 'Transfer failed'));
      });
  },
};
