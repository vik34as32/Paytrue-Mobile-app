import type { AepsTransaction } from '@/modules/aeps/types';
import type {
  AepsLedgerDetail,
  AepsLedgerItem,
  AepsLedgerPage,
  AepsLedgerServiceFilter,
  AepsLedgerSummary,
  AepsLedgerTimelineStep,
} from '@/modules/aeps/types/ledger.types';
import { AEPS_LEDGER_PAGE_LIMIT } from '@/modules/aeps/types/ledger.types';
import {
  asRecord,
  pickNumber,
  pickString,
} from '@/modules/aeps/utils/aepsHelpers';

const maskAadhaar = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) {
    return value || '—';
  }
  const last4 = digits.slice(-4);
  return `XXXX XXXX ${last4}`;
};

export const normalizeServiceKey = (
  value: string,
): AepsLedgerServiceFilter | 'UNKNOWN' => {
  const s = value.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (
    s.includes('CASH_WITHDRAW') ||
    s.includes('WITHDRAWAL') ||
    s === 'CW' ||
    s === 'CASH_WITHDRAWAL'
  ) {
    return 'CASH_WITHDRAWAL';
  }
  if (s.includes('DEPOSIT') || s === 'CD' || s === 'CASH_DEPOSIT') {
    return 'CASH_DEPOSIT';
  }
  if (
    s.includes('BALANCE') ||
    s.includes('BE') ||
    s === 'BALANCE_ENQUIRY' ||
    s === 'BAL_ENQUIRY'
  ) {
    return 'BALANCE_ENQUIRY';
  }
  if (s.includes('MINI') || s === 'MS' || s === 'MINI_STATEMENT') {
    return 'MINI_STATEMENT';
  }
  if (s.includes('AADHAAR') || s.includes('AADHAR') || s === 'AP') {
    return 'AADHAAR_PAY';
  }
  return 'UNKNOWN';
};

const isToday = (iso: string): boolean => {
  if (!iso) {
    return false;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return false;
  }
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

const isSuccess = (status: string) => {
  const s = status.toUpperCase();
  return s.includes('SUCCESS') || s.includes('COMPLETE') || s === 'PAID';
};

const isPending = (status: string) => {
  const s = status.toUpperCase();
  return (
    s.includes('PENDING') ||
    s.includes('INITIAT') ||
    s.includes('PROCESS') ||
    s === 'IN_PROGRESS'
  );
};

const mapRow = (row: Record<string, unknown>, index: number): AepsLedgerItem => {
  const referenceId =
    pickString(row, [
      'referenceId',
      'externalRef',
      'refId',
      'txnReference',
      'id',
    ]) || `aeps-${index}`;
  const type = pickString(
    row,
    ['type', 'service', 'transactionType', 'serviceType', 'mode'],
    'AEPS',
  );
  const aadhaarRaw = pickString(row, [
    'aadhaarMasked',
    'maskedAadhaar',
    'aadhaar',
    'uid',
    'customerAadhaar',
  ]);
  const date =
    pickString(row, [
      'date',
      'createdAt',
      'transactionDate',
      'txnDate',
      'updatedAt',
      'completedAt',
    ]) || new Date().toISOString();

  return {
    id:
      pickString(row, ['id', 'txnId', 'transactionId', 'referenceId']) ||
      referenceId,
    referenceId,
    transactionId: pickString(row, [
      'txnId',
      'transactionId',
      'bankTxnId',
      'ipayId',
    ]),
    type,
    serviceKey: normalizeServiceKey(type),
    status: pickString(
      row,
      ['status', 'txnStatus', 'transactionStatus', 'orderStatus'],
      'UNKNOWN',
    ),
    amount: pickNumber(row, [
      'amount',
      'withdrawalAmount',
      'txnAmount',
      'transactionAmount',
      'transferAmount',
    ]),
    walletDebit: pickNumber(row, [
      'walletDebit',
      'debitAmount',
      'totalDebitAmount',
      'deductionAmount',
    ]),
    creditAmount: pickNumber(row, [
      'creditAmount',
      'creditedAmount',
      'netCreditedAmount',
    ]),
    commission: pickNumber(row, ['commission', 'commision', 'agentCommission']),
    charges: pickNumber(row, [
      'charges',
      'chargeAmount',
      'charge',
      'fee',
      'serviceCharge',
    ]),
    gst: pickNumber(row, ['gst', 'gstAmount', 'GST', 'tax']),
    customerName: pickString(row, [
      'customerName',
      'name',
      'beneficiaryName',
      'accountHolderName',
    ]),
    customerMobile: pickString(row, [
      'customerMobile',
      'mobile',
      'mobileNumber',
      'phone',
    ]),
    aadhaarMasked: aadhaarRaw ? maskAadhaar(aadhaarRaw) : '—',
    bankName: pickString(row, ['bankName', 'bank', 'bank_name']),
    bankIin: pickString(row, ['bankIin', 'bankIIN', 'iin', 'IIN']),
    accountNumber: pickString(row, [
      'accountNumber',
      'account_number',
      'maskedAccountNumber',
    ]),
    ifsc: pickString(row, ['ifsc', 'IFSC', 'bankIfsc']),
    rrn: pickString(row, ['rrn', 'RRN', 'bankRRN']),
    utr: pickString(row, ['utr', 'UTR', 'bankUtr']),
    date,
    provider: pickString(row, ['provider', 'gateway', 'channel', 'npci']),
    responseCode: pickString(row, [
      'responseCode',
      'respCode',
      'actCode',
      'code',
    ]),
    responseMessage: pickString(row, [
      'responseMessage',
      'message',
      'statusMessage',
      'statusDesc',
      'remarks',
    ]),
    openingBalance: pickNumber(row, [
      'openingBalance',
      'openBalance',
      'balanceBefore',
    ]),
    closingBalance: pickNumber(row, [
      'closingBalance',
      'closeBalance',
      'balanceAfter',
      'availableBalance',
      'balance',
    ]),
    raw: row,
  };
};

export const collectAepsLedgerRows = (payload: unknown): unknown[] => {
  const looksLikeTxn = (value: unknown): boolean => {
    const row = asRecord(value);
    if (!row) {
      return false;
    }
    return Boolean(
      row.referenceId ||
        row.customerMobile ||
        row.aadhaarMasked ||
        row.withdrawalAmount != null ||
        row.bankIIN ||
        row.bankIin,
    );
  };

  const fromArray = (value: unknown): unknown[] => {
    if (!Array.isArray(value) || value.length === 0) {
      return [];
    }
    if (value.every(item => typeof item !== 'object' || item == null)) {
      return [];
    }
    if (value.some(looksLikeTxn)) {
      return value;
    }
    return [];
  };

  const direct = fromArray(payload);
  if (direct.length) {
    return direct;
  }

  const root = asRecord(payload);
  if (!root) {
    return [];
  }

  const layers = [
    root,
    asRecord(root.data),
    asRecord(asRecord(root.data)?.data),
    asRecord(root.result),
    asRecord(root.payload),
  ].filter(Boolean) as Record<string, unknown>[];

  const keys = [
    'records',
    'items',
    'entries',
    'transactions',
    'txns',
    'rows',
    'list',
    'ledger',
    'history',
    'data',
  ];

  for (const layer of layers) {
    for (const key of keys) {
      const found = fromArray(layer[key]);
      if (found.length) {
        return found;
      }
    }
  }

  return [];
};

export const buildLedgerSummary = (
  items: AepsLedgerItem[],
): AepsLedgerSummary => {
  let todayCount = 0;
  let todayAmount = 0;
  let successCount = 0;
  let pendingCount = 0;

  items.forEach(item => {
    if (isToday(item.date)) {
      todayCount += 1;
      todayAmount += item.amount || 0;
    }
    if (isSuccess(item.status)) {
      successCount += 1;
    } else if (isPending(item.status)) {
      pendingCount += 1;
    }
  });

  return { todayCount, todayAmount, successCount, pendingCount };
};

export const mapAepsLedgerPage = (
  payload: unknown,
  page: number,
  limit = AEPS_LEDGER_PAGE_LIMIT,
): AepsLedgerPage => {
  const root = asRecord(payload);
  const nested = asRecord(root?.data) || root;
  const list = collectAepsLedgerRows(payload);
  const items = list
    .map((item, index) => {
      const row = asRecord(item);
      return row ? mapRow(row, index) : null;
    })
    .filter(Boolean) as AepsLedgerItem[];

  const meta = asRecord(nested?.meta) || asRecord(root?.meta);
  const total =
    pickNumber(meta, ['total', 'totalCount', 'count']) ||
    pickNumber(nested, ['total', 'totalCount', 'count', 'totalRecords']) ||
    pickNumber(root, ['total', 'totalCount', 'count']) ||
    items.length;

  const totalPages = pickNumber(meta, ['totalPages', 'pages']);
  const hasMoreFlag =
    typeof nested?.hasMore === 'boolean'
      ? nested.hasMore
      : typeof root?.hasMore === 'boolean'
        ? root.hasMore
        : undefined;

  const hasPaginationMeta =
    hasMoreFlag !== undefined ||
    totalPages > 0 ||
    nested?.page !== undefined ||
    nested?.total !== undefined ||
    meta?.total !== undefined ||
    nested?.totalCount !== undefined ||
    root?.page !== undefined ||
    root?.total !== undefined;

  const hasMore = hasPaginationMeta
    ? (hasMoreFlag ?? (totalPages > 0 ? page < totalPages : page * limit < total))
    : false;

  const summaryRoot = asRecord(nested?.summary) || asRecord(root?.summary);
  const summary: AepsLedgerSummary = summaryRoot
    ? {
        todayCount: pickNumber(summaryRoot, [
          'todayCount',
          'todayTransactions',
          'todayTxn',
        ]),
        todayAmount: pickNumber(summaryRoot, [
          'todayAmount',
          'todayVolume',
          'todayTxnAmount',
        ]),
        successCount: pickNumber(summaryRoot, [
          'successCount',
          'successful',
          'successTxn',
        ]),
        pendingCount: pickNumber(summaryRoot, [
          'pendingCount',
          'pending',
          'pendingTxn',
        ]),
      }
    : buildLedgerSummary(items);

  const summaryLooksEmpty =
    !summaryRoot ||
    (summary.todayCount === 0 &&
      summary.todayAmount === 0 &&
      summary.successCount === 0 &&
      summary.pendingCount === 0);

  return {
    items,
    page,
    limit,
    total,
    hasMore,
    summary: summaryLooksEmpty ? buildLedgerSummary(items) : summary,
  };
};

export const buildTimeline = (item: AepsLedgerItem): AepsLedgerTimelineStep[] => {
  const success = isSuccess(item.status);
  const failed =
    item.status.toUpperCase().includes('FAIL') ||
    item.status.toUpperCase().includes('DECLIN') ||
    item.status.toUpperCase().includes('ERROR');
  const pending = isPending(item.status) && !success && !failed;

  return [
    {
      id: 'initiated',
      title: 'Transaction Initiated',
      description: 'Request created on PayTrue',
      completed: true,
      active: false,
    },
    {
      id: 'sent',
      title: 'Request Sent',
      description: 'Forwarded to AEPS provider',
      completed: true,
      active: false,
    },
    {
      id: 'bank',
      title: 'Bank Processing',
      description: item.bankName || 'Bank authentication in progress',
      completed: success || failed,
      active: pending,
    },
    {
      id: 'done',
      title: success ? 'Completed' : failed ? 'Failed' : 'Awaiting Completion',
      description: item.responseMessage || undefined,
      completed: success,
      active: failed || (!success && !pending),
    },
  ];
};

export const mapAepsLedgerDetail = (
  payload: unknown,
  fallbackRef: string,
): AepsLedgerDetail => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || root;
  const item = mapRow(
    {
      ...nested,
      referenceId:
        pickString(nested, ['referenceId', 'externalRef', 'id']) || fallbackRef,
    },
    0,
  );
  return {
    ...item,
    timeline: buildTimeline(item),
  };
};

/** Keep dashboard / legacy list mapper in sync with richer ledger rows. */
export const ledgerItemToTransaction = (
  item: AepsLedgerItem,
): AepsTransaction => ({
  id: item.id,
  type: item.type,
  amount: item.amount,
  status: item.status,
  date: item.date,
  aadhaarMasked: item.aadhaarMasked,
  bankName: item.bankName,
  rrn: item.rrn || item.utr,
  referenceId: item.referenceId,
  raw: item.raw,
});
