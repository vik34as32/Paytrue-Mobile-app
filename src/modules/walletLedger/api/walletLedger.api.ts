import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type {
  WalletLedgerAgent,
  WalletLedgerEntry,
  WalletLedgerPage,
  WalletLedgerParams,
  WalletLedgerRetailer,
} from '@/modules/walletLedger/types';

type JsonMap = Record<string, unknown>;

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

const mapRetailer = (raw: unknown): WalletLedgerRetailer | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  return {
    id: pickString(row, ['id']),
    name: pickString(row, ['name']),
    userCode: pickString(row, ['userCode', 'code']),
    mobile: pickString(row, ['mobile', 'phone']),
  };
};

const mapAgent = (raw: unknown): WalletLedgerAgent | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  return {
    id: pickString(row, ['id']),
    name: pickString(row, ['name']),
    userCode: pickString(row, ['userCode', 'code']),
  };
};

export const mapWalletLedgerEntry = (raw: unknown): WalletLedgerEntry | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = pickString(row, ['id', 'ledgerId']);
  if (!id) {
    return null;
  }
  return {
    id,
    ledgerId: pickString(row, ['ledgerId', 'id'], id),
    ledgerNo: pickString(row, ['ledgerNo']),
    rowNumber: pickNumber(row, ['rowNumber']),
    date: pickString(row, ['date']),
    time: pickString(row, ['time']),
    createdAt: pickString(row, ['createdAt']),
    transactionId: pickString(row, ['transactionId']),
    referenceId: pickString(row, ['referenceId']),
    retailerId: pickString(row, ['retailerId']),
    retailer: mapRetailer(row.retailer),
    agentId: pickString(row, ['agentId']),
    agent: mapAgent(row.agent),
    parentId: pickString(row, ['parentId']),
    service: pickString(row, ['service']),
    serviceType: pickString(row, ['serviceType']),
    transactionType: pickString(row, ['transactionType']),
    description: pickString(row, ['description']),
    status: pickString(row, ['status']),
    openingBalance: pickNumber(row, ['openingBalance']),
    transactionAmount: pickNumber(row, ['transactionAmount']),
    charge: pickNumber(row, ['charge']),
    gst: pickNumber(row, ['gst']),
    commission: pickNumber(row, ['commission']),
    tds: pickNumber(row, ['tds']),
    amountCr: pickNumber(row, ['amountCr']),
    amountDr: pickNumber(row, ['amountDr']),
    closingBalance: pickNumber(row, ['closingBalance']),
    walletType: pickString(row, ['walletType']),
    remarks: pickString(row, ['remarks']),
    apiReference: pickString(row, ['apiReference']),
    operatorReference: pickString(row, ['operatorReference']),
    raw: row,
  };
};

export const mapWalletLedgerPage = (
  response: { data: ApiResponse<unknown> },
  params: WalletLedgerParams,
): WalletLedgerPage => {
  assertSuccess(response);
  const body = response.data as ApiResponse<unknown> & {
    pagination?: JsonMap;
  };
  const listRaw = unwrap(response);
  const list = Array.isArray(listRaw)
    ? listRaw
    : Array.isArray(asRecord(listRaw)?.items)
      ? ((asRecord(listRaw)?.items as unknown[]) || [])
      : [];

  const items = list
    .map(mapWalletLedgerEntry)
    .filter((item): item is WalletLedgerEntry => Boolean(item));

  const pagination =
    asRecord(body.pagination) ||
    asRecord(asRecord(body.data)?.pagination) ||
    {};

  const page = pickNumber(pagination, ['page'], params.page ?? 1);
  const limit = pickNumber(pagination, ['limit'], params.limit ?? 20);
  const total = pickNumber(pagination, ['total'], items.length);
  const totalPages = pickNumber(
    pagination,
    ['totalPages'],
    limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1,
  );

  return {
    items,
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
};

export const walletLedgerApi = {
  list(params: WalletLedgerParams = {}) {
    const query: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      sortBy: params.sortBy || 'createdAt',
      sortOrder: params.sortOrder || 'desc',
      type: params.type || 'ALL',
      excludePending: params.excludePending === true ? 1 : 0,
      excludeCommission: params.excludeCommission === true ? 1 : 0,
    };
    if (params.search?.trim()) {
      query.search = params.search.trim();
    }
    if (params.fromDate) {
      query.fromDate = params.fromDate;
    }
    if (params.toDate) {
      query.toDate = params.toDate;
    }

    return apiClient
      .get<ApiResponse<JsonMap[]>>('/api/v1/retailer/wallet-ledger', {
        params: query,
      })
      .then(res => mapWalletLedgerPage(res, params));
  },
};
