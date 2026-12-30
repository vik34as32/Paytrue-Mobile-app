import type { ReceiptData } from '@/types/receipt';
import { formatINR } from '@/utils/currency';

export const formatReceiptDate = (
  value?: string | Date | number | null,
): string => {
  if (value == null || value === '') {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatReceiptTime = (
  value?: string | Date | number | null,
  explicitTime?: string,
): string => {
  if (explicitTime?.trim()) {
    return explicitTime.trim();
  }
  if (value == null || value === '') {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatReceiptAmount = (amount: number): string => formatINR(amount);

export const isReceiptSuccess = (status: string): boolean => {
  const value = status.trim().toUpperCase();
  return (
    value === 'SUCCESS' ||
    value === 'SUCCESSFUL' ||
    value === 'COMPLETED' ||
    value === 'PAID' ||
    value === 'APPROVED'
  );
};

export type DmtLikeReceipt = {
  status?: string;
  message?: string;
  amount?: number;
  mode?: string;
  transactionId?: string;
  reference?: string;
  rrn?: string;
  utr?: string;
  date?: string | Date | number | null;
  remitter?: { name?: string; mobile?: string };
  beneficiary?: {
    name?: string;
    bankName?: string;
    accountNumber?: string;
    accountMasked?: string;
    ifsc?: string;
    mobile?: string;
  };
  wallet?: { closingBalance?: number | null };
  charges?: number | null;
  gst?: number | null;
};

export const mapDmtReceiptData = (receipt: DmtLikeReceipt): ReceiptData => ({
  status: isReceiptSuccess(receipt.status || '')
    ? 'SUCCESS'
    : (receipt.status || 'PENDING').toUpperCase(),
  headline: receipt.message || 'Transaction Successful',
  amount: receipt.amount ?? 0,
  paidTo: receipt.beneficiary?.name,
  bankName: receipt.beneficiary?.bankName,
  referenceId:
    receipt.reference ||
    receipt.utr ||
    receipt.rrn ||
    receipt.transactionId,
  transactionId: receipt.transactionId,
  date: receipt.date,
  service: receipt.mode
    ? `DMT Money Transfer (${String(receipt.mode).toUpperCase()})`
    : 'DMT Money Transfer',
  serviceType: 'DMT',
  sender: receipt.remitter?.name,
  charges: receipt.charges,
  gst: receipt.gst,
  walletBalance: receipt.wallet?.closingBalance,
  accountNumber:
    receipt.beneficiary?.accountNumber ||
    receipt.beneficiary?.accountMasked,
  ifsc: receipt.beneficiary?.ifsc,
  rrn: receipt.rrn,
  utr: receipt.utr,
  mobile: receipt.beneficiary?.mobile || receipt.remitter?.mobile,
  message: receipt.message,
});

export type DmtLedgerLikeItem = {
  status?: string;
  amount?: number | string;
  reference?: string;
  transactionId?: string;
  bankRef?: string;
  transferMode?: string;
  beneficiaryName?: string;
  bankName?: string;
  beneficiaryAccount?: string;
  ifsc?: string;
  createdAt?: string | number | Date | null;
  remitterName?: string;
  senderName?: string;
  remitterMobile?: string;
  senderMobile?: string;
  charges?: number | string | null;
  charge?: number | string | null;
  gst?: number | string | null;
  closingBalance?: number | string | null;
};

export const mapDmtLedgerReceiptData = (
  item: DmtLedgerLikeItem,
  payment?: {
    amount?: number;
    charges?: number;
    gst?: number;
    closingBalance?: number;
  },
): ReceiptData => ({
  status: isReceiptSuccess(item.status || '')
    ? 'SUCCESS'
    : String(item.status || 'PENDING').toUpperCase(),
  headline: isReceiptSuccess(item.status || '')
    ? 'Transaction Successful'
    : 'Transaction Update',
  amount: payment?.amount ?? (Number(item.amount) || 0),
  paidTo: item.beneficiaryName,
  bankName: item.bankName,
  referenceId: item.reference || item.transactionId || item.bankRef,
  transactionId: item.transactionId,
  date: item.createdAt,
  service: item.transferMode
    ? `DMT Money Transfer (${String(item.transferMode).toUpperCase()})`
    : 'DMT Money Transfer',
  serviceType: 'DMT',
  sender: item.remitterName || item.senderName,
  charges:
    payment?.charges ??
    (item.charges != null
      ? Number(item.charges)
      : item.charge != null
        ? Number(item.charge)
        : null),
  gst: payment?.gst ?? (item.gst != null ? Number(item.gst) : null),
  walletBalance:
    payment?.closingBalance ??
    (item.closingBalance != null ? Number(item.closingBalance) : null),
  accountNumber: item.beneficiaryAccount,
  ifsc: item.ifsc,
  utr: item.bankRef,
  mobile: item.remitterMobile || item.senderMobile,
});

export const mapUpiAtmReceiptData = (input: {
  amount: number;
  mobile?: string;
  txnId?: string | null;
  referenceId?: string | null;
  rrn?: string | null;
  providerReference?: string | null;
  completedAt?: string | number | Date | null;
  responseMessage?: string | null;
}): ReceiptData => ({
  status: 'SUCCESS',
  headline: 'Transaction Successful',
  amount: input.amount,
  paidTo: input.mobile ? `Customer · ${input.mobile}` : 'UPI ATM Customer',
  bankName: 'UPI ATM',
  referenceId:
    input.providerReference ||
    input.referenceId ||
    input.rrn ||
    input.txnId ||
    undefined,
  transactionId: input.txnId || undefined,
  date: input.completedAt || new Date(),
  service: 'UPI ATM Cash Withdrawal',
  serviceType: 'UPI_ATM',
  sender: 'PayTrue Retailer',
  rrn: input.rrn || undefined,
  mobile: input.mobile,
  message: input.responseMessage || undefined,
});
