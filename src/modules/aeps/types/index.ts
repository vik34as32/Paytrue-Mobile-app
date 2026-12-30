export type AepsProvider = 'nsdl' | 'icici';

export type BiometricDeviceType = 'morpho' | 'mantra';

export type AepsServiceType =
  | 'cash_withdrawal'
  | 'cash_deposit'
  | 'balance_enquiry'
  | 'mini_statement'
  | 'aadhaar_pay'
  | 'upi_atm'
  | 'history';

export interface BiometricDevice {
  id: BiometricDeviceType;
  name: string;
  serviceName: string;
  accent: string;
  accentDark: string;
  deviceId: string;
  /** Candidate Android package names for this RD vendor */
  packages: string[];
}

export interface AepsRetailerProfile {
  name: string;
  retailerId: string;
  lastLogin: string;
}

export interface AepsServiceItem {
  id: AepsServiceType;
  title: string;
  icon: string;
  color: string;
  backgroundColor: string;
  isNew?: boolean;
}

export interface AepsTransaction {
  id: string;
  type: string;
  amount: number;
  /** Dynamic status from backend — never assume fixed labels */
  status: string;
  date: string;
  aadhaarMasked?: string;
  bankName?: string;
  rrn?: string;
  referenceId?: string;
  raw?: Record<string, unknown>;
}

export interface AepsBank {
  id: string;
  name: string;
  shortName: string;
  /** InstantPay bank IIN used as bankIIN in AEPS APIs */
  iin?: string;
}

export type AepsFinalOutcome = 'SUCCESS' | 'FAILED' | 'PENDING';

export interface AepsTxnResult {
  service: AepsServiceType;
  status: string;
  externalRef: string;
  amount: number;
  balance: number;
  rrn: string;
  transactionId: string;
  message: string;
  /** Provider / bank leg */
  providerStatus?: string;
  /** Wallet debit/credit leg */
  walletStatus?: string;
  /** Ledger / accounting leg */
  ledgerStatus?: string;
  /** Overall transaction status from backend */
  transactionStatus?: string;
  /** Computed after provider + wallet (+ ledger) validation */
  finalOutcome?: AepsFinalOutcome;
  settlementReason?: string;
  customerName?: string;
  accountNumber?: string;
  bankName?: string;
  walletDebit?: number;
  walletCredit?: number;
  openingBalance?: number;
  closingBalance?: number;
  commission?: number;
  miniStatement: Array<{
    date: string;
    narration: string;
    amount: string;
    type: string;
  }>;
  raw: Record<string, unknown>;
}
