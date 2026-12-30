/** Internal transfer remark — never shown or editable in retailer UI. */
export const COMMISSION_TRANSFER_REMARKS = 'transfer main wallet' as const;

export type CommissionTxnType = 'CREDIT' | 'DEBIT' | string;

/** Mapped from GET /api/v1/wallet/commission */
export interface CommissionWalletBalance {
  id: string;
  walletType: string;
  balance: number;
  holdAmount: number;
  availableBalance: number;
  currency: string;
  status: string;
  /**
   * Main wallet balance (from profile / transfer result).
   * Not returned by the commission wallet endpoint.
   */
  mainWallet: number | null;
  /** Alias of availableBalance for home / profile consumers */
  commissionWallet: number;
  totalCommissionEarned: number;
  totalCommissionTransferred: number;
  raw: Record<string, unknown>;
}

export interface CommissionHistoryItem {
  id: string;
  transactionId: string;
  amount: number;
  type: CommissionTxnType;
  /** Business txn class from API — COMMISSION, SETTLEMENT, etc. */
  txnType: string;
  status: string;
  date: string;
  openingBalance: number;
  closingBalance: number;
  narration: string;
  referenceNumber: string;
  serviceId: string;
  raw: Record<string, unknown>;
}

export interface CommissionTransferHistoryItem {
  id: string;
  transactionId: string;
  amount: number;
  openingCommissionWallet: number;
  closingCommissionWallet: number;
  openingMainWallet: number;
  closingMainWallet: number;
  date: string;
  status: string;
  referenceNumber: string;
  narration: string;
  raw: Record<string, unknown>;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface CommissionHistoryParams {
  page?: number;
  limit?: number;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

/** Public transfer input — remarks are injected by the API layer only. */
export interface TransferCommissionPayload {
  amount: number;
}

export interface TransferCommissionResult {
  amount: number;
  previousCommissionBalance: number;
  newCommissionBalance: number;
  mainWalletBalance: number;
  balance: CommissionWalletBalance;
  message: string;
}
