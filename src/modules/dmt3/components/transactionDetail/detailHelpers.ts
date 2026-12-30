import type { Dmt3TransactionItem as DmtTransactionItem } from '@/modules/dmt3/types';
import {
  isSuccessTxnStatus,
  isTerminalTxnStatus,
} from '@/modules/dmt3/utils/kycStatus';
import { formatINR } from '@/utils/currency';

export type TxnVisualStatus =
  | 'SUCCESS'
  | 'FAILED'
  | 'PENDING'
  | 'REFUNDED'
  | 'REVERSED';

export interface TxnStatusMeta {
  key: TxnVisualStatus;
  label: string;
  color: string;
  background: string;
  message: string;
  icon: string;
}

export const DETAIL_COLORS = {
  background: '#F8FAFC',
  primary: '#F75F0C',
  success: '#16A34A',
  danger: '#DC2626',
  warning: '#D97706',
  pending: '#2563EB',
  text: '#111827',
  secondary: '#6B7280',
  card: '#FFFFFF',
  border: '#E5E7EB',
  softSuccess: '#ECFDF5',
  softDanger: '#FEF2F2',
  softPending: '#EFF6FF',
  softWarning: '#FFFBEB',
  softRefund: '#F5F3FF',
} as const;

const normalize = (value: string): string =>
  value.trim().toUpperCase().replace(/[\s-]+/g, '_');

export const resolveTxnVisualStatus = (status: string): TxnVisualStatus => {
  const normalized = normalize(status || '');
  if (
    normalized.includes('REFUND') ||
    normalized === 'REFUNDED'
  ) {
    return 'REFUNDED';
  }
  if (normalized.includes('REVERS')) {
    return 'REVERSED';
  }
  if (
    normalized.includes('FAIL') ||
    normalized.includes('REJECT') ||
    normalized.includes('CANCEL') ||
    normalized.includes('ERROR')
  ) {
    return 'FAILED';
  }
  if (isSuccessTxnStatus(status)) {
    return 'SUCCESS';
  }
  if (!isTerminalTxnStatus(status) || normalized.includes('PEND') || normalized.includes('PROCESS')) {
    return 'PENDING';
  }
  return 'PENDING';
};

export const getTxnStatusMeta = (status: string): TxnStatusMeta => {
  const key = resolveTxnVisualStatus(status);
  switch (key) {
    case 'SUCCESS':
      return {
        key,
        label: 'SUCCESS',
        color: DETAIL_COLORS.success,
        background: DETAIL_COLORS.softSuccess,
        message: 'Money Sent Successfully',
        icon: 'check',
      };
    case 'FAILED':
      return {
        key,
        label: 'FAILED',
        color: DETAIL_COLORS.danger,
        background: DETAIL_COLORS.softDanger,
        message: 'Transfer Failed',
        icon: 'close',
      };
    case 'REFUNDED':
      return {
        key,
        label: 'REFUNDED',
        color: '#7C3AED',
        background: DETAIL_COLORS.softRefund,
        message: 'Amount Refunded',
        icon: 'cash-refund',
      };
    case 'REVERSED':
      return {
        key,
        label: 'REVERSED',
        color: DETAIL_COLORS.warning,
        background: DETAIL_COLORS.softWarning,
        message: 'Transaction Reversed',
        icon: 'backup-restore',
      };
    default:
      return {
        key: 'PENDING',
        label: 'PENDING',
        color: DETAIL_COLORS.pending,
        background: DETAIL_COLORS.softPending,
        message: 'Transfer In Progress',
        icon: 'clock-outline',
      };
  }
};

export const maskAccountNumber = (account?: string): string => {
  const digits = (account || '').replace(/\D/g, '');
  if (!digits) {
    return '————';
  }
  const last4 = digits.slice(-4);
  return `****${last4}`;
};

export const maskMobile = (mobile?: string): string => {
  const digits = (mobile || '').replace(/\D/g, '');
  if (digits.length < 4) {
    return mobile || '—';
  }
  if (digits.length >= 10) {
    return `${digits.slice(0, 2)}XXXXXX${digits.slice(-2)}`;
  }
  return `${digits.slice(0, 2)}XXXX${digits.slice(-2)}`;
};

export const formatDetailDateTime = (value?: string): string => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const datePart = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}\n${timePart}`;
};

export const formatDetailDateLine = (value?: string): string => {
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

export const formatTimeOnly = (value?: string, fallbackMinutes = 0): string => {
  const base = value ? new Date(value) : new Date();
  if (Number.isNaN(base.getTime())) {
    return '—';
  }
  const date = new Date(base.getTime() + fallbackMinutes * 60_000);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const getPaymentBreakdown = (item: DmtTransactionItem) => {
  const amount = Number(item.amount) || 0;
  const chargesRaw = Number(item.charges) || 0;
  const debitRaw = Number(item.debitAmount) || 0;
  const inferredGst =
    debitRaw > 0 ? Math.round((debitRaw - amount - chargesRaw) * 100) / 100 : 0;
  const gst =
    inferredGst > 0
      ? inferredGst
      : Math.round(chargesRaw * 0.18 * 100) / 100;
  const totalDebited =
    debitRaw > 0 ? debitRaw : Math.round((amount + chargesRaw + gst) * 100) / 100;

  return {
    amount,
    charges: chargesRaw,
    gst,
    totalDebited,
    openingBalance: Number(item.openingBalance) || 0,
    closingBalance: Number(item.closingBalance) || 0,
  };
};

export const buildReceiptShareText = (item: DmtTransactionItem): string => {
  const status = getTxnStatusMeta(item.status);
  const pay = getPaymentBreakdown(item);
  return [
    'PayTrue DMT Receipt',
    `Status: ${status.label}`,
    `Amount: ${formatINR(pay.amount)}`,
    `Total Debited: ${formatINR(pay.totalDebited)}`,
    `Reference: ${item.reference || '-'}`,
    `Transaction ID: ${item.transactionId || '-'}`,
    `UTR: ${item.bankRef || '-'}`,
    `Mode: ${item.transferMode || 'IMPS'}`,
    `Beneficiary: ${item.beneficiaryName || '-'}`,
    `Bank: ${item.bankName || '-'}`,
    `Account: ${maskAccountNumber(item.beneficiaryAccount)}`,
    `Date: ${formatDetailDateLine(item.createdAt)}`,
  ].join('\n');
};

export interface TimelineStep {
  id: string;
  title: string;
  time: string;
  active: boolean;
}

export const buildTimeline = (item: DmtTransactionItem): TimelineStep[] => {
  const status = resolveTxnVisualStatus(item.status);
  const created = item.createdAt || item.updatedAt;
  const updated = item.updatedAt || item.createdAt;

  const steps: TimelineStep[] = [
    {
      id: 'initiated',
      title: 'Transaction Initiated',
      time: formatTimeOnly(created, 0),
      active: true,
    },
    {
      id: 'processing',
      title: 'Bank Processing',
      time: formatTimeOnly(created, 1),
      active: status !== 'FAILED',
    },
    {
      id:
        status === 'FAILED'
          ? 'failed'
          : status === 'REFUNDED' || status === 'REVERSED'
            ? 'settled'
            : 'credited',
      title:
        status === 'FAILED'
          ? 'Transfer Failed'
          : status === 'REFUNDED'
            ? 'Amount Refunded'
            : status === 'REVERSED'
              ? 'Transaction Reversed'
              : status === 'PENDING'
                ? 'Awaiting Confirmation'
                : 'Money Credited',
      time: formatTimeOnly(updated || created, status === 'PENDING' ? 2 : 2),
      active: status !== 'PENDING' || Boolean(updated),
    },
  ];

  if (status === 'PENDING') {
    steps[2].active = false;
  }

  return steps;
};
