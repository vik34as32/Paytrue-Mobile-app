export type UpiAtmTxnStatus =
  | 'SUCCESS'
  | 'PENDING'
  | 'FAILED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'ERROR'
  | 'TIMEOUT'
  | 'EXPIRED'
  | string;

/** UI chips only — pending is never shown in history. */
export type UpiAtmStatusFilter = 'ALL' | 'SUCCESS' | 'FAILED';

export type UpiAtmDateFilter =
  | 'ALL'
  | 'TODAY'
  | 'YESTERDAY'
  | 'LAST_7'
  | 'LAST_30';

export interface UpiAtmStatusResult {
  status: UpiAtmTxnStatus;
  txnId: string;
  referenceId: string;
  providerReference: string;
  rrn: string;
  amount: number;
  customerMobile: string;
  responseMessage: string;
  remarks: string;
  walletSettlementStatus: string;
  qrStatus: string;
  charges: number;
  gst: number;
  commission: number;
  transferAmount: number;
  creditedAmount: number;
  createdAt: string;
  completedAt: string;
  failureReason: string;
  raw: Record<string, unknown>;
}

export interface UpiAtmHistoryItem {
  id: string;
  status: UpiAtmTxnStatus;
  amount: number;
  customerMobile: string;
  txnId: string;
  referenceId: string;
  providerReference: string;
  rrn: string;
  date: string;
  time: string;
  createdAt: string;
  completedAt: string;
  responseMessage: string;
  remarks: string;
  walletSettlementStatus: string;
  qrStatus: string;
  charges: number;
  gst: number;
  commission: number;
  transferAmount: number;
  creditedAmount: number;
  raw: Record<string, unknown>;
}

export interface UpiAtmHistoryPage {
  items: UpiAtmHistoryItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface UpiAtmHistoryQuery {
  page?: number;
  limit?: number;
  status?: UpiAtmStatusFilter;
  dateFilter?: UpiAtmDateFilter;
  search?: string;
  signal?: AbortSignal;
}

/** Poll UPI ATM payment status while QR is active. */
export const UPI_ATM_POLL_MS = 5000;

export const isUpiAtmSuccess = (status: string): boolean => {
  const s = status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (
    s === 'SUCCESS' ||
    s === 'SUCCESSFUL' ||
    s === 'COMPLETED' ||
    s === 'PAID' ||
    s === 'SETTLED'
  ) {
    return true;
  }
  if (s.includes('FAIL') || s.includes('EXPIRE') || s.includes('REJECT')) {
    return false;
  }
  return s.includes('SUCCESS') || s.includes('COMPLETE') || s.includes('SETTLE');
};

export const isUpiAtmFailed = (status: string): boolean => {
  const s = status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (
    s === 'FAILED' ||
    s === 'DECLINED' ||
    s === 'CANCELLED' ||
    s === 'CANCELED' ||
    s === 'ERROR' ||
    s === 'TIMEOUT' ||
    s === 'EXPIRED' ||
    s === 'REJECTED' ||
    s === 'FAILURE' ||
    s === 'FAIL'
  ) {
    return true;
  }
  return (
    s.includes('FAIL') ||
    s.includes('DECLIN') ||
    s.includes('REJECT') ||
    s.includes('CANCEL') ||
    s.includes('EXPIRE') ||
    s.includes('TIMEOUT') ||
    s.includes('ERROR')
  );
};

export const isUpiAtmTerminal = (status: string): boolean =>
  isUpiAtmSuccess(status) || isUpiAtmFailed(status);

/** Statuses that must never appear in UPI ATM History UI. */
const HIDDEN_HISTORY_STATUSES = [
  'PENDING',
  'IN_PROGRESS',
  'INPROGRESS',
  'PROCESSING',
  'INITIATED',
  'INIT',
  'INITIALIZED',
  'CREATED',
  'QR_GENERATED',
] as const;

export const isUpiAtmHiddenHistoryStatus = (status: string): boolean => {
  const s = status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!s) {
    return true;
  }
  return HIDDEN_HISTORY_STATUSES.some(
    code => s === code || s.includes(code),
  );
};

/** History list: SUCCESS / FAILED (and synonyms) only — never pending. */
export const isUpiAtmHistoryVisible = (status: string): boolean => {
  if (isUpiAtmHiddenHistoryStatus(status)) {
    return false;
  }
  return isUpiAtmSuccess(status) || isUpiAtmFailed(status);
};
