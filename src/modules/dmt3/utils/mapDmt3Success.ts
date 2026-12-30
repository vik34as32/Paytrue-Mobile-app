import type { Beneficiary, TransferReceipt } from '@/modules/dmt3/types';
import { isSuccessTxnStatus } from '@/modules/dmt3/utils/kycStatus';
import { pickTxnReference, pickTxnStatus } from '@/modules/dmt3/utils/mappers';

export interface Dmt3SuccessView {
  bankName: string;
  ifsc: string;
  beneficiaryName: string;
  accountNumber: string;
  accountMasked: string;
  remitterName: string;
  mobile: string;
  amount: number;
  charges: number;
  gst: number;
  commission: number;
  totalDebit: number;
  openingBalance: number | null;
  closingBalance: number | null;
  transactionId: string;
  utr: string;
  bankRef: string;
  reference: string;
  status: string;
  dateIso: string;
  mode: string;
  message: string;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const str = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return '';
};

const num = (...values: unknown[]): number | null => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value.replace(/,/g, ''));
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return null;
};

export const maskAccountKeepLast4 = (account?: string | null): string => {
  const digits = String(account || '').replace(/\D/g, '');
  if (!digits) {
    return 'XXXXXXXX';
  }
  if (digits.length <= 4) {
    return digits;
  }
  return `${'X'.repeat(Math.max(digits.length - 4, 8))}${digits.slice(-4)}`;
};

export const formatDmt3SuccessDate = (value?: string | null): string => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const unwrapPayload = (transaction?: unknown): Record<string, unknown> => {
  const root = asRecord(transaction) ?? {};
  const nested = asRecord(root.data) ?? asRecord(root.result) ?? {};
  const deep = asRecord(nested.data) ?? asRecord(nested.result) ?? {};
  return { ...root, ...nested, ...deep };
};

const isTransferSuccess = (
  raw: Record<string, unknown>,
  receipt?: TransferReceipt | null,
): boolean => {
  const status = str(
    pickTxnStatus(raw),
    receipt?.status,
    raw.status,
    raw.providerStatus,
    raw.apiOutcome,
    raw.txnStatus,
  );
  const message = str(raw.message, receipt?.message);
  return (
    isSuccessTxnStatus(status) ||
    raw.success === true ||
    receipt?.status === 'SUCCESS' ||
    String(raw.apiOutcome || '').toUpperCase() === 'SUCCESS' ||
    String(raw.providerStatus || '').toUpperCase() === 'SUCCESS' ||
    /transfer successful|transferred successfully|money transferred/i.test(
      message,
    )
  );
};

export const mapDmt3SuccessView = (params: {
  transaction?: unknown;
  receipt?: TransferReceipt | null;
  beneficiary?: Beneficiary | null;
}): Dmt3SuccessView | null => {
  const raw = unwrapPayload(params.transaction);
  const receipt = params.receipt;
  const nestedBene = asRecord(raw.beneficiary);
  const nestedRemitter = asRecord(raw.remitter);
  const nestedRetailer = asRecord(raw.retailer);
  const beneficiary = params.beneficiary ?? receipt?.beneficiary ?? null;
  const wallet = asRecord(raw.wallet) ?? asRecord(receipt?.wallet);

  if (!isTransferSuccess(raw, receipt) && !receipt) {
    return null;
  }

  const accountNumber = str(
    nestedBene?.accountNumber,
    nestedBene?.accountMasked,
    raw.accountNumber,
    raw.accountMasked,
    raw.beneficiaryAccount,
    beneficiary?.accountNumber,
    beneficiary?.accountMasked,
    receipt?.beneficiary.accountNumber,
    receipt?.beneficiary.accountMasked,
  );
  const accountMasked = str(
    raw.accountMasked,
    nestedBene?.accountMasked,
    beneficiary?.accountMasked,
  ) || maskAccountKeepLast4(accountNumber);

  const amount =
    num(
      wallet?.transferAmount,
      wallet?.amount,
      raw.amount,
      raw.transferAmount,
      receipt?.amount,
    ) ?? 0;
  const charges =
    num(
      wallet?.charge,
      wallet?.charges,
      raw.charges,
      raw.charge,
      receipt?.charges,
    ) ?? 0;
  const gst = num(raw.gst, receipt?.gst) ?? 0;
  const commission =
    num(
      wallet?.commissionAmount,
      wallet?.commission,
      raw.commissionAmount,
      raw.commission,
    ) ?? 0;
  const totalDebit =
    num(
      wallet?.totalDeducted,
      wallet?.debitAmount,
      raw.totalDebited,
      raw.totalDebit,
      raw.finalDebit,
      receipt?.finalDebit,
    ) ?? amount + charges + gst;

  const reference = str(
    pickTxnReference(params.transaction ?? raw),
    raw.reference,
    raw.clientTxnId,
    raw.externalRef,
    receipt?.reference,
    receipt?.transactionId,
  );
  const transactionId = str(
    raw.clientTxnId,
    raw.transactionId,
    raw.txnId,
    raw.providerTxnId,
    raw.id,
    receipt?.transactionId,
    reference,
  );
  const utr = str(
    raw.utr,
    raw.UTR,
    raw.bankRef,
    raw.bankReference,
    receipt?.utr,
    receipt?.rrn,
  );

  return {
    bankName: str(
      raw.bankName,
      nestedBene?.bankName,
      beneficiary?.bankName,
      receipt?.beneficiary.bankName,
    ),
    ifsc: str(
      raw.ifscCode,
      raw.ifsc,
      nestedBene?.ifscCode,
      nestedBene?.ifsc,
      beneficiary?.ifsc,
      receipt?.beneficiary.ifsc,
    ),
    beneficiaryName: str(
      raw.payeeName,
      nestedBene?.name,
      raw.beneficiaryName,
      beneficiary?.name,
      receipt?.beneficiary.name,
    ),
    accountNumber: accountNumber || accountMasked,
    accountMasked,
    remitterName: str(
      raw.payerName,
      nestedRemitter?.name,
      receipt?.remitter.name,
    ),
    mobile: str(
      nestedBene?.mobile,
      nestedRemitter?.mobile,
      raw.retailerMobile,
      nestedRetailer?.mobile,
      receipt?.remitter.mobile,
      beneficiary?.mobile,
    ),
    amount,
    charges,
    gst,
    commission,
    totalDebit,
    openingBalance: num(
      wallet?.openingBalance,
      raw.openingBalance,
      receipt?.wallet?.openingBalance,
    ),
    closingBalance: num(
      wallet?.closingBalance,
      raw.closingBalance,
      receipt?.wallet?.closingBalance,
    ),
    transactionId: transactionId || '—',
    utr,
    bankRef: str(raw.bankRef, utr),
    reference: reference || transactionId || '—',
    status: 'SUCCESS',
    dateIso: str(
      raw.finalizedAt,
      raw.createdAt,
      raw.transactionDate,
      raw.updatedAt,
      receipt?.date,
    ) || new Date().toISOString(),
    mode: str(raw.transferMode, raw.mode, receipt?.mode, 'IMPS').toUpperCase(),
    message: str(
      raw.message,
      receipt?.message,
      'IMPS transfer successful. Amount has been credited to the beneficiary bank account.',
    ),
  };
};
