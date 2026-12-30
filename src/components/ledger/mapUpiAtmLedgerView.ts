import type {
  LedgerInfoRowData,
  LedgerSettlementRow,
  LedgerTimelineStep,
} from '@/components/ledger/types';
import type { UpiAtmHistoryItem } from '@/modules/aeps/types/upiAtm.types';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';
import { formatINR } from '@/utils/currency';

type JsonMap = Record<string, unknown>;

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickRaw = (raw: JsonMap | null, keys: string[]): string => {
  if (!raw) {
    return '';
  }
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return '';
};

const pickRawNumber = (raw: JsonMap | null, keys: string[]): number | null => {
  if (!raw) {
    return null;
  }
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return null;
};

const splitIso = (iso: string) => {
  if (!iso) {
    return { date: '', time: '' };
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { date: iso, time: '' };
  }
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }),
  };
};

export const buildUpiAtmSummaryRows = (
  item: UpiAtmHistoryItem,
): LedgerInfoRowData[] => {
  const raw = asRecord(item.raw);
  const terminalId = pickRaw(raw, ['terminalId', 'terminal_id', 'tid']);
  const merchantName = pickRaw(raw, [
    'merchantName',
    'merchant_name',
    'outletName',
    'shopName',
  ]);

  const rows: LedgerInfoRowData[] = [
    {
      id: 'service',
      icon: 'qrcode-scan',
      label: 'Service',
      value: 'UPI ATM',
    },
    {
      id: 'type',
      icon: 'cash-plus',
      label: 'Transaction Type',
      value: pickRaw(raw, ['transactionType', 'txnType']) || 'Collection',
    },
    {
      id: 'mode',
      icon: 'cellphone-nfc',
      label: 'Payment Mode',
      value: pickRaw(raw, ['paymentMode', 'mode']) || 'UPI QR',
    },
    {
      id: 'wallet',
      icon: 'wallet-outline',
      label: 'Wallet Status',
      value: item.walletSettlementStatus || '—',
    },
    {
      id: 'ref',
      icon: 'tag-outline',
      label: 'Reference Number',
      value: item.referenceId || '—',
      copyable: true,
    },
    {
      id: 'provider',
      icon: 'lan',
      label: 'Provider Reference',
      value: item.providerReference || '—',
      copyable: true,
    },
    {
      id: 'rrn',
      icon: 'barcode',
      label: 'RRN',
      value: item.rrn || '—',
      copyable: true,
    },
    {
      id: 'mobile',
      icon: 'cellphone',
      label: 'Customer Mobile',
      value: item.customerMobile || '—',
      copyable: true,
    },
  ];

  if (terminalId) {
    rows.push({
      id: 'terminal',
      icon: 'cellphone-link',
      label: 'Terminal ID',
      value: terminalId,
      copyable: true,
    });
  }
  if (merchantName) {
    rows.push({
      id: 'merchant',
      icon: 'storefront-outline',
      label: 'Merchant Name',
      value: merchantName,
    });
  }

  rows.push({
    id: 'qr',
    icon: 'qrcode',
    label: 'QR Status',
    value: item.qrStatus || item.status || '—',
  });

  return rows;
};

export const buildUpiAtmSettlementRows = (
  item: UpiAtmHistoryItem,
): LedgerSettlementRow[] => {
  const raw = asRecord(item.raw);
  const original = item.amount;
  const transfer = item.transferAmount || item.amount;
  const charges = item.charges;
  const gst = item.gst;
  const commission = item.commission;
  const credited = item.creditedAmount;
  const net =
    credited > 0
      ? credited
      : Math.max(0, transfer - charges - gst);

  const opening = pickRawNumber(raw, [
    'openingWalletBalance',
    'openingBalance',
    'walletOpeningBalance',
  ]);
  const closing = pickRawNumber(raw, [
    'closingWalletBalance',
    'closingBalance',
    'walletClosingBalance',
  ]);

  const rows: LedgerSettlementRow[] = [
    { id: 'original', label: 'Original Amount', value: formatINR(original) },
    { id: 'transfer', label: 'Transfer Amount', value: formatINR(transfer) },
    { id: 'charges', label: 'Charges', value: formatINR(charges), muted: true },
    { id: 'gst', label: 'GST', value: formatINR(gst), muted: true },
    {
      id: 'commission',
      label: 'Commission',
      value: formatINR(commission),
      muted: true,
    },
    {
      id: 'net',
      label: 'Net Settlement',
      value: formatINR(net),
      highlight: true,
    },
    {
      id: 'credit',
      label: 'Wallet Credit',
      value: formatINR(credited || net),
    },
  ];

  if (opening !== null) {
    rows.push({
      id: 'opening',
      label: 'Opening Wallet Balance',
      value: formatINR(opening),
    });
  }
  if (closing !== null) {
    rows.push({
      id: 'closing',
      label: 'Closing Wallet Balance',
      value: formatINR(closing),
    });
  }

  return rows;
};

export const buildUpiAtmTimeline = (
  item: UpiAtmHistoryItem,
): LedgerTimelineStep[] => {
  const success = isUpiAtmSuccess(item.status);
  const failed = isUpiAtmFailed(item.status);
  const pending = !success && !failed;
  const created = splitIso(item.createdAt);
  const completed = splitIso(item.completedAt);

  const steps: LedgerTimelineStep[] = [
    {
      id: 'created',
      title: 'Created',
      description: 'Transaction request created',
      date: item.date || created.date,
      time: item.time || created.time,
      icon: 'plus',
      state: 'done',
    },
    {
      id: 'qr',
      title: 'QR Generated',
      description: item.qrStatus
        ? `QR status: ${item.qrStatus}`
        : 'Customer QR generated for collection',
      date: item.date || created.date,
      time: item.time || created.time,
      icon: 'qrcode',
      state: item.qrStatus || item.createdAt ? 'done' : pending ? 'active' : 'upcoming',
    },
    {
      id: 'pending',
      title: 'Payment Pending',
      description: 'Awaiting customer UPI payment',
      date: item.date || created.date,
      time: item.time || created.time,
      icon: 'clock-outline',
      state: pending ? 'active' : 'done',
    },
    {
      id: 'payment',
      title: failed ? 'Payment Failed' : 'Payment Success',
      description: failed
        ? item.responseMessage || 'Payment was not completed'
        : item.responseMessage || 'Customer payment confirmed',
      date: completed.date || (success || failed ? item.date : ''),
      time: completed.time || (success || failed ? item.time : ''),
      icon: failed ? 'close' : 'check',
      state: success || failed ? 'done' : 'upcoming',
    },
    {
      id: 'settlement',
      title: 'Settlement Completed',
      description: item.walletSettlementStatus
        ? `Wallet: ${item.walletSettlementStatus}`
        : success
          ? 'Amount settled to retailer wallet'
          : 'Settlement pending confirmation',
      date: completed.date,
      time: completed.time,
      icon: 'wallet',
      state: success && item.walletSettlementStatus
        ? 'done'
        : success
          ? 'active'
          : 'upcoming',
    },
  ];

  return steps;
};

export const buildUpiAtmReceiptText = (item: UpiAtmHistoryItem): string =>
  [
    'PayTrue — UPI ATM Receipt',
    `Status: ${item.status}`,
    `Amount: ${formatINR(item.amount)}`,
    `Customer Mobile: ${item.customerMobile || '—'}`,
    `Transaction ID: ${item.txnId || '—'}`,
    `Reference ID: ${item.referenceId || '—'}`,
    `Provider Reference: ${item.providerReference || '—'}`,
    `RRN: ${item.rrn || '—'}`,
    `Date: ${item.date || '—'}`,
    `Time: ${item.time || '—'}`,
    item.responseMessage ? `Message: ${item.responseMessage}` : '',
    item.remarks ? `Remarks: ${item.remarks}` : '',
  ]
    .filter(Boolean)
    .join('\n');

export const pickResponseCode = (item: UpiAtmHistoryItem): string => {
  const raw = asRecord(item.raw);
  return (
    pickRaw(raw, ['responseCode', 'respCode', 'code', 'statusCode']) || '—'
  );
};
