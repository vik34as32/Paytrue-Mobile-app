import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';

export interface AepsWalletBalanceData {
  success: boolean;
  balance: number;
  currency: string;
  walletType: string;
  status: string;
}

export interface AepsWalletBalanceResult {
  balance: number;
  currency: string;
  walletType: string;
  status: string;
  raw: AepsWalletBalanceData;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const toFiniteNumber = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  return 0;
};

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
};

/**
 * GET /api/v1/wallet/aeps/balance
 * Uses shared Axios client (Bearer JWT + refresh on 401).
 */
export const getAepsWalletBalance = async (): Promise<AepsWalletBalanceResult> => {
  const response = await apiClient.get<
    ApiResponse<AepsWalletBalanceData | Record<string, unknown>>
  >('/api/v1/wallet/aeps/balance');

  const body = response.data;
  if (body && typeof body === 'object' && 'success' in body && body.success === false) {
    throw new Error(body.message || 'Unable to fetch AEPS wallet balance');
  }

  const data = asRecord(
    body && typeof body === 'object' && 'data' in body
      ? (body as ApiResponse<AepsWalletBalanceData>).data
      : body,
  );

  const nested = asRecord(data?.data) || data || {};

  const balance = toFiniteNumber(
    nested.balance ?? nested.walletBalance ?? nested.amount ?? data?.balance,
  );

  return {
    balance: Number.isFinite(balance) ? balance : 0,
    currency: pickString(nested.currency, data?.currency, 'INR') || 'INR',
    walletType: pickString(nested.walletType, data?.walletType, 'AEPS') || 'AEPS',
    status: pickString(nested.status, data?.status, 'ACTIVE') || 'ACTIVE',
    raw: {
      success: Boolean(nested.success ?? true),
      balance: Number.isFinite(balance) ? balance : 0,
      currency: pickString(nested.currency, 'INR') || 'INR',
      walletType: pickString(nested.walletType, 'AEPS') || 'AEPS',
      status: pickString(nested.status, 'ACTIVE') || 'ACTIVE',
    },
  };
};

export interface AepsTripleBalances {
  userId: string;
  mainWalletBalance: number;
  aepsWalletBalance: number;
  commissionWalletBalance: number;
  currency: string;
}

const unwrapPayload = (body: unknown): Record<string, unknown> => {
  if (body && typeof body === 'object' && 'success' in body) {
    const typed = body as ApiResponse<Record<string, unknown>> & {
      success?: boolean;
      message?: string;
    };
    if (typed.success === false) {
      throw new Error(typed.message || 'Wallet request failed');
    }
  }
  const record = asRecord(body);
  const data = asRecord(record?.data) || record || {};
  return asRecord(data.data) || data;
};

const unwrapWalletPair = (value: unknown) => {
  const record = asRecord(value) || {};
  return {
    openingBalance: toFiniteNumber(record.openingBalance),
    closingBalance: toFiniteNumber(record.closingBalance),
  };
};

/**
 * GET /api/v1/wallet/aeps/balances — Main + AEPS + Commission snapshot.
 */
export const getAepsTripleBalances = async (): Promise<AepsTripleBalances> => {
  const response = await apiClient.get<ApiResponse<Record<string, unknown>>>(
    '/api/v1/wallet/aeps/balances',
  );
  const nested = unwrapPayload(response.data);
  return {
    userId: pickString(nested.userId),
    mainWalletBalance: toFiniteNumber(nested.mainWalletBalance),
    aepsWalletBalance: toFiniteNumber(
      nested.aepsWalletBalance ?? nested.balance,
    ),
    commissionWalletBalance: toFiniteNumber(nested.commissionWalletBalance),
    currency: pickString(nested.currency, 'INR') || 'INR',
  };
};

export interface AepsReverseTransferResult {
  referenceNumber: string;
  amount: number;
  aepsWallet: { openingBalance: number; closingBalance: number };
  mainWallet: { openingBalance: number; closingBalance: number };
}

/**
 * POST /api/v1/wallet/aeps/reverse — move funds from AEPS wallet to Main wallet.
 */
export const reverseAepsToMain = async (params: {
  amount: number;
  remarks?: string;
}): Promise<AepsReverseTransferResult> => {
  const response = await apiClient.post<ApiResponse<Record<string, unknown>>>(
    '/api/v1/wallet/aeps/reverse',
    {
      amount: params.amount,
      remarks: params.remarks,
    },
  );
  const nested = unwrapPayload(response.data);
  const amount = toFiniteNumber(nested.amount ?? params.amount);
  return {
    referenceNumber: pickString(nested.referenceNumber),
    amount,
    aepsWallet: unwrapWalletPair(nested.aepsWallet),
    mainWallet: unwrapWalletPair(nested.mainWallet),
  };
};
