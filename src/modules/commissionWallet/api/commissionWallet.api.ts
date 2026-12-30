import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import {
  COMMISSION_TRANSFER_REMARKS,
  type CommissionHistoryItem,
  type CommissionHistoryParams,
  type CommissionTransferHistoryItem,
  type CommissionWalletBalance,
  type PaginatedResult,
  type TransferCommissionPayload,
} from '@/modules/commissionWallet/types';

type JsonMap = Record<string, unknown>;

const WALLET_COMMISSION = '/api/v1/wallet/commission';
const LEGACY_BASE = '/api/v1/commission-wallet';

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

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (
  source: JsonMap | null,
  keys: string[],
  fallback = '',
): string => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
};

const pickNumber = (
  source: JsonMap | null,
  keys: string[],
  fallback = 0,
): number => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return fallback;
};

const extractList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  for (const key of [
    'entries',
    'items',
    'history',
    'transactions',
    'records',
    'rows',
    'data',
    'transfers',
    'ledger',
  ]) {
    if (Array.isArray(root[key])) {
      return root[key] as unknown[];
    }
  }
  const nested = asRecord(root.data);
  if (nested) {
    for (const key of [
      'entries',
      'items',
      'history',
      'transactions',
      'records',
      'rows',
      'transfers',
      'ledger',
    ]) {
      if (Array.isArray(nested[key])) {
        return nested[key] as unknown[];
      }
    }
  }
  return [];
};

const extractMeta = (
  payload: unknown,
  fallbackPage: number,
  fallbackLimit: number,
) => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || {};
  const meta = asRecord(root.meta) || asRecord(nested.meta) || root;
  const page = pickNumber(meta, ['page', 'currentPage'], fallbackPage);
  const limit = pickNumber(meta, ['limit', 'pageSize', 'perPage'], fallbackLimit);
  const total = pickNumber(meta, ['total', 'totalCount', 'count'], 0);
  const totalPages = pickNumber(
    meta,
    ['totalPages', 'pageCount'],
    limit > 0 && total > 0 ? Math.ceil(total / limit) : page,
  );
  return { page, limit, total, totalPages };
};

/** Map GET /api/v1/wallet/commission response. */
export const mapBalance = (
  payload: unknown,
  mainWallet: number | null = null,
): CommissionWalletBalance => {
  let root = asRecord(payload) || {};
  if (asRecord(root.data) && !('balance' in root) && !('availableBalance' in root)) {
    root = asRecord(root.data) || root;
  }
  const nested = asRecord(root.data) || root;

  const balance = pickNumber(nested, ['balance']);
  const availableBalance = pickNumber(
    nested,
    ['availableBalance', 'available_balance', 'available'],
    balance,
  );
  const holdAmount = pickNumber(nested, ['holdAmount', 'hold_amount', 'hold']);

  return {
    id: pickString(nested, ['id', 'walletId', 'uuid']),
    walletType: pickString(nested, ['walletType', 'wallet_type', 'type'], 'COMMISSION'),
    balance,
    holdAmount,
    availableBalance,
    currency: pickString(nested, ['currency'], 'INR'),
    status: pickString(nested, ['status'], 'ACTIVE'),
    mainWallet,
    commissionWallet: availableBalance,
    totalCommissionEarned: pickNumber(nested, [
      'totalCommissionEarned',
      'total_commission_earned',
      'totalEarned',
    ]),
    totalCommissionTransferred: pickNumber(nested, [
      'totalCommissionTransferred',
      'total_commission_transferred',
      'totalTransferred',
    ]),
    raw: nested,
  };
};

export const mapHistoryItem = (raw: unknown): CommissionHistoryItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = pickString(row, ['id', 'transactionId', 'txnId', 'uuid']);
  if (!id) {
    return null;
  }

  // Prefer creditDebit / type — txnType is COMMISSION|SETTLEMENT, not CR/DR
  const typeRaw = pickString(
    row,
    ['creditDebit', 'type', 'entryType', 'transactionType'],
    'CREDIT',
  );
  const upper = typeRaw.toUpperCase();
  const type: CommissionHistoryItem['type'] =
    upper.includes('DEB') || upper === 'DR'
      ? 'DEBIT'
      : upper.includes('CRED') || upper === 'CR'
        ? 'CREDIT'
        : upper;

  const referenceNumber = pickString(row, [
    'reference',
    'referenceNumber',
    'reference_number',
    'referenceId',
    'refNo',
    'rrn',
    'utr',
  ]);

  return {
    id,
    transactionId: pickString(
      row,
      ['transactionId', 'txnId', 'reference', 'referenceId'],
      id,
    ),
    amount: pickNumber(row, [
      'amount',
      'transactionAmount',
      'txnAmount',
      'commissionAmount',
      'creditedAmount',
      'totalDebitAmount',
    ]),
    type,
    txnType: pickString(row, ['txnType', 'transactionType', 'entryType']),
    status: pickString(row, ['status', 'txnStatus'], 'SUCCESS'),
    date: pickString(row, [
      'createdAt',
      'date',
      'txnDate',
      'transactionDate',
      'updatedAt',
    ]),
    openingBalance: pickNumber(row, [
      'openingBalance',
      'opening_balance',
      'openBalance',
      'beforeBalance',
      'currentWalletBalance',
    ]),
    closingBalance: pickNumber(row, [
      'closingBalance',
      'closing_balance',
      'closeBalance',
      'afterBalance',
      'updatedBalance',
    ]),
    narration: pickString(row, [
      'remarks',
      'narration',
      'description',
      'remark',
      'note',
      'message',
    ]),
    referenceNumber:
      referenceNumber || pickString(row, ['transactionId', 'txnId'], id),
    serviceId: pickString(row, ['serviceId', 'service_id']),
    raw: row,
  };
};

export const mapTransferHistoryItem = (
  raw: unknown,
): CommissionTransferHistoryItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = pickString(row, [
    'id',
    'transactionId',
    'txnId',
    'uuid',
    'transferId',
  ]);
  if (!id) {
    return null;
  }
  return {
    id,
    transactionId: pickString(
      row,
      ['transactionId', 'txnId', 'reference', 'transferId'],
      id,
    ),
    amount: pickNumber(row, [
      'amount',
      'transferredAmount',
      'transferAmount',
      'txnAmount',
    ]),
    openingCommissionWallet: pickNumber(row, [
      'openingCommissionWallet',
      'openingCommissionBalance',
      'commissionOpeningBalance',
      'fromOpeningBalance',
    ]),
    closingCommissionWallet: pickNumber(row, [
      'closingCommissionWallet',
      'closingCommissionBalance',
      'commissionClosingBalance',
      'fromClosingBalance',
    ]),
    openingMainWallet: pickNumber(row, [
      'openingMainWallet',
      'openingMainBalance',
      'mainOpeningBalance',
      'toOpeningBalance',
    ]),
    closingMainWallet: pickNumber(row, [
      'closingMainWallet',
      'closingMainBalance',
      'mainClosingBalance',
      'toClosingBalance',
    ]),
    date: pickString(row, [
      'date',
      'createdAt',
      'transferDate',
      'txnDate',
      'updatedAt',
    ]),
    status: pickString(row, ['status', 'transferStatus'], 'SUCCESS'),
    referenceNumber: pickString(
      row,
      ['referenceNumber', 'reference', 'referenceId', 'transferId', 'txnId'],
      id,
    ),
    narration: pickString(row, ['narration', 'description', 'message']),
    raw: row,
  };
};

const mapPaginated = <T>(
  payload: unknown,
  params: CommissionHistoryParams,
  mapper: (raw: unknown) => T | null,
): PaginatedResult<T> => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const items = extractList(payload)
    .map(mapper)
    .filter((item): item is T => Boolean(item));
  const meta = extractMeta(payload, page, limit);
  const total = meta.total || items.length;
  const totalPages =
    meta.totalPages ||
    (meta.limit > 0 ? Math.max(1, Math.ceil(total / meta.limit)) : page);
  return {
    items,
    page: meta.page || page,
    limit: meta.limit || limit,
    total,
    totalPages,
    hasMore: (meta.page || page) < totalPages && items.length > 0,
  };
};

const buildHistoryQuery = (params: CommissionHistoryParams) => {
  const query: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  };
  if (params.search?.trim()) {
    query.search = params.search.trim();
  }
  if (params.fromDate) {
    query.fromDate = params.fromDate;
    query.startDate = params.fromDate;
  }
  if (params.toDate) {
    query.toDate = params.toDate;
    query.endDate = params.toDate;
  }
  return query;
};

export const commissionWalletApi = {
  getBalance(mainWallet: number | null = null) {
    return apiClient
      .get<ApiResponse<JsonMap>>(WALLET_COMMISSION)
      .then(res => {
        assertSuccess(res);
        return mapBalance(unwrap(res), mainWallet);
      });
  },

  /**
   * Remarks are always injected here — never accept from UI.
   */
  transfer(payload: TransferCommissionPayload) {
    return apiClient
      .post<ApiResponse<JsonMap>>(`${WALLET_COMMISSION}/transfer-to-main`, {
        amount: payload.amount,
        remarks: COMMISSION_TRANSFER_REMARKS,
      })
      .then(res => {
        assertSuccess(res);
        return unwrap(res);
      });
  },

  getHistory(params: CommissionHistoryParams = {}) {
    const query = buildHistoryQuery(params);
    return apiClient
      .get<ApiResponse<JsonMap>>(`${WALLET_COMMISSION}/ledger`, {
        params: query,
      })
      .then(res => {
        assertSuccess(res);
        return mapPaginated(unwrap(res), params, mapHistoryItem);
      });
  },

  getTransferHistory(params: CommissionHistoryParams = {}) {
    const query = buildHistoryQuery(params);
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>(`${LEGACY_BASE}/transfer-history`, {
        params: query,
      })
      .then(res => {
        assertSuccess(res);
        return mapPaginated(unwrap(res), params, mapTransferHistoryItem);
      });
  },
};
