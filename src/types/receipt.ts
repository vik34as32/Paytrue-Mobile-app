import type { ImageSourcePropType } from 'react-native';

export type ReceiptServiceType =
  | 'DMT'
  | 'AEPS_CASH_WITHDRAWAL'
  | 'AEPS_CASH_DEPOSIT'
  | 'BALANCE_ENQUIRY'
  | 'MINI_STATEMENT'
  | 'AADHAAR_PAY'
  | 'WALLET_TRANSFER'
  | 'RECHARGE'
  | 'BBPS'
  | 'UPI_ATM'
  | (string & {});

export type ReceiptStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | (string & {});

export interface ReceiptField {
  id: string;
  label: string;
  value: string;
  icon?: string;
}

/**
 * Canonical receipt payload for every PayTrue service.
 * Only data changes — UI stays shared via ReceiptCard.
 */
export interface ReceiptData {
  status: ReceiptStatus;
  statusLabel?: string;
  headline?: string;
  amount: number;
  paidTo?: string;
  bankName?: string;
  referenceId?: string;
  transactionId?: string;
  date?: string | Date | number | null;
  time?: string;
  service: string;
  serviceType?: ReceiptServiceType;
  sender?: string;
  charges?: number | null;
  gst?: number | null;
  walletBalance?: number | null;
  accountNumber?: string;
  ifsc?: string;
  rrn?: string;
  utr?: string;
  mobile?: string;
  message?: string;
  logoSource?: ImageSourcePropType;
  /** Extra rows appended after the standard fields */
  extraFields?: ReceiptField[];
}

export const RECEIPT_CAPTURE_WIDTH = 1080;
export const RECEIPT_CAPTURE_HEIGHT = 1920;
