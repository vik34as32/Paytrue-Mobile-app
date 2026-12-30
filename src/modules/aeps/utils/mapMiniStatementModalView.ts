import type { AepsTxnResult } from '@/modules/aeps/types';
import {
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
} from '@/modules/aeps/utils/aepsHelpers';
import { mapMiniStatementRows } from '@/modules/aeps/utils/mappers';
import { maskAadhaar } from '@/modules/profile/utils/mask';

export interface MiniStatementModalView {
  status: string;
  message: string;
  bankName: string;
  accountNumber: string;
  aadhaarMasked: string;
  customerMobile: string;
  customerName: string;
  rrn: string;
  transactionId: string;
  ipayId: string;
  referenceId: string;
  createdAt: string;
  timestamp: string;
  bankAccountBalance: number;
  payableValue: number;
  rows: Array<{ date: string; narration: string; amount: string; type: string }>;
}

const skipDummyRrn = (value: string): string =>
  value && !/^(0+|00)$/.test(value) ? value : '';

export const mapMiniStatementModalView = (
  result: AepsTxnResult | null | undefined,
  fallbacks?: {
    bankName?: string;
    aadhaar?: string;
    mobile?: string;
  },
): MiniStatementModalView => {
  const raw = result?.raw || {};
  const status = result?.status || pickTxnStatus(raw) || 'UNKNOWN';
  const rrn = skipDummyRrn(
    result?.rrn ||
      pickTxnField(raw, ['bankRRN', 'bankRrn', 'rrn', 'RRN', 'operatorId']),
  );
  const aadhaarRaw =
    pickTxnField(raw, ['aadhaarMasked', 'maskedAadhaar', 'aadhaar']) ||
    fallbacks?.aadhaar ||
    '';

  return {
    status,
    message:
      result?.message ||
      pickTxnField(raw, ['message', 'statusDesc', 'statusMessage']) ||
      '',
    bankName:
      result?.bankName ||
      pickTxnField(raw, ['bankName', 'bank', 'bank_name']) ||
      fallbacks?.bankName ||
      '',
    accountNumber:
      result?.accountNumber ||
      pickTxnField(raw, ['accountNumber', 'account_number', 'maskedAccount']) ||
      '',
    aadhaarMasked: aadhaarRaw ? maskAadhaar(aadhaarRaw) : '',
    customerMobile:
      pickTxnField(raw, ['customerMobile', 'mobile', 'mobileNumber']) ||
      fallbacks?.mobile ||
      '',
    customerName:
      result?.customerName || pickTxnField(raw, ['customerName']) || '',
    rrn,
    transactionId:
      result?.transactionId ||
      pickTxnField(raw, ['txnId', 'orderid', 'orderId', 'walletIpayId']) ||
      '',
    ipayId: pickTxnField(raw, ['ipayId']),
    referenceId:
      result?.externalRef ||
      pickTxnField(raw, ['referenceId', 'externalRef']) ||
      '',
    createdAt: pickTxnField(raw, ['createdAt', 'updatedAt']),
    timestamp: pickTxnField(raw, ['timestamp']),
    bankAccountBalance: pickTxnNumber(
      raw,
      ['bankAccountBalance', 'accountBalance', 'availableBalance'],
      NaN,
    ),
    payableValue: pickTxnNumber(
      raw,
      ['payableValue', 'charges', 'chargeAmount'],
      NaN,
    ),
    rows: result?.miniStatement?.length
      ? result.miniStatement
      : mapMiniStatementRows(raw),
  };
};

export const formatMiniStatementWhen = (iso: string, fallback = ''): string => {
  if (!iso) {
    return fallback;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};
