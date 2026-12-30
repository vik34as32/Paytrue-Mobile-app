export type WalletLedgerTypeFilter =
  | 'ALL'
  | 'CREDIT'
  | 'DEBIT'
  | 'COMMISSION'
  | 'TOPUP';

export interface WalletLedgerRetailer {
  id: string;
  name: string;
  userCode: string;
  mobile: string;
}

export interface WalletLedgerAgent {
  id: string;
  name: string;
  userCode: string;
}

export interface WalletLedgerEntry {
  id: string;
  ledgerId: string;
  ledgerNo: string;
  rowNumber: number;
  date: string;
  time: string;
  createdAt: string;
  transactionId: string;
  referenceId: string;
  retailerId: string;
  retailer: WalletLedgerRetailer | null;
  agentId: string;
  agent: WalletLedgerAgent | null;
  parentId: string;
  service: string;
  serviceType: string;
  transactionType: string;
  description: string;
  status: string;
  openingBalance: number;
  transactionAmount: number;
  charge: number;
  gst: number;
  commission: number;
  tds: number;
  amountCr: number;
  amountDr: number;
  closingBalance: number;
  walletType: string;
  remarks: string;
  apiReference: string;
  operatorReference: string;
  raw: Record<string, unknown>;
}

export interface WalletLedgerParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  type?: WalletLedgerTypeFilter | string;
  excludePending?: boolean;
  excludeCommission?: boolean;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

export interface WalletLedgerPage {
  items: WalletLedgerEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}
