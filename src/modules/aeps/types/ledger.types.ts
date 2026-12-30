export type AepsLedgerServiceFilter =
  | 'ALL'
  | 'CASH_WITHDRAWAL'
  | 'CASH_DEPOSIT'
  | 'BALANCE_ENQUIRY'
  | 'MINI_STATEMENT'
  | 'AADHAAR_PAY';

export type AepsLedgerStatusFilter =
  | 'ALL'
  | 'SUCCESS'
  | 'FAILED'
  | 'PENDING'
  | 'INITIATED';

export interface AepsLedgerFilters {
  referenceId: string;
  serviceType: AepsLedgerServiceFilter;
  status: AepsLedgerStatusFilter;
  dateFrom: string;
  dateTo: string;
  search: string;
}

export interface AepsLedgerItem {
  id: string;
  referenceId: string;
  transactionId: string;
  type: string;
  serviceKey: AepsLedgerServiceFilter | 'UNKNOWN';
  status: string;
  amount: number;
  walletDebit: number;
  commission: number;
    charges: number;
    gst: number;
    creditAmount: number;
    customerName: string;
    customerMobile: string;
    aadhaarMasked: string;
    bankName: string;
    bankIin: string;
    accountNumber: string;
  ifsc: string;
  rrn: string;
  utr: string;
  date: string;
  provider: string;
  responseCode: string;
  responseMessage: string;
  openingBalance: number;
  closingBalance: number;
  raw: Record<string, unknown>;
}

export interface AepsLedgerPage {
  items: AepsLedgerItem[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  summary: AepsLedgerSummary;
}

export interface AepsLedgerSummary {
  todayCount: number;
  todayAmount: number;
  successCount: number;
  pendingCount: number;
}

export interface AepsLedgerDetail extends AepsLedgerItem {
  timeline: AepsLedgerTimelineStep[];
}

export interface AepsLedgerTimelineStep {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  active: boolean;
}

export const DEFAULT_AEPS_LEDGER_FILTERS: AepsLedgerFilters = {
  referenceId: '',
  serviceType: 'ALL',
  status: 'ALL',
  dateFrom: '',
  dateTo: '',
  search: '',
};

export const AEPS_LEDGER_PAGE_LIMIT = 100;
