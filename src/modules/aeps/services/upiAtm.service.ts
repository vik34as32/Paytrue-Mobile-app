import type { JsonMap } from '@/modules/aeps/api/upiAtm.api';
import { upiAtmApi } from '@/modules/aeps/api/upiAtm.api';
import type {
  UpiAtmDateFilter,
  UpiAtmHistoryItem,
  UpiAtmHistoryPage,
  UpiAtmHistoryQuery,
  UpiAtmStatusResult,
} from '@/modules/aeps/types/upiAtm.types';
import { getGeoPoint, makeExternalRef } from '@/modules/dmt/utils/location';
import { ServiceManager } from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';
import { getErrorMessage } from '@/utils/error';

export interface UpiAtmQrResponse {
  qrImage: string;
  amount: number;
  txnId: string;
  status: string;
  expiryDt: string;
  displayExpirySec: number;
  providerReference: string;
  externalRef: string;
  /** Platform ref for GET /upi-atm/status/{referenceId} */
  referenceId: string;
  raw: JsonMap;
}

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (
  source: JsonMap | null,
  keys: string[],
  fallback = '',
): string => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
};

const pickNumber = (
  source: JsonMap | null,
  keys: string[],
  fallback = 0,
): number => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (
      typeof value === 'string' &&
      value.trim() &&
      !Number.isNaN(Number(value))
    ) {
      return Number(value);
    }
  }
  return fallback;
};

export const toQrImageUri = (qrImage: string): string => {
  const value = qrImage?.trim() || '';
  if (!value) {
    return '';
  }
  if (
    value.startsWith('data:') ||
    value.startsWith('http://') ||
    value.startsWith('https://')
  ) {
    return value;
  }
  const mime = value.startsWith('/9j/') ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${value}`;
};

export const mapGenerateQrResponse = (
  payload: unknown,
  fallbackAmount: number,
  externalRef: string,
): UpiAtmQrResponse => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || root;

  const displayExpirySec = pickNumber(nested, [
    'displayExpirySec',
    'display_expiry_sec',
    'expirySec',
    'expirySeconds',
  ]);

  const mappedExternalRef = pickString(
    nested,
    ['externalRef', 'external_ref'],
    externalRef,
  );
  const referenceId = pickString(
    nested,
    ['referenceId', 'reference_id', 'refId', 'ref_id'],
    mappedExternalRef,
  );

  return {
    qrImage: pickString(nested, ['qrImage', 'qr_image', 'qrCode', 'qr']),
    amount: pickNumber(nested, ['amount'], fallbackAmount),
    txnId: pickString(nested, [
      'txnId',
      'txn_id',
      'transactionId',
      'transaction_id',
    ]),
    status: pickString(nested, ['status'], 'PENDING'),
    expiryDt: pickString(nested, [
      'expiryDt',
      'expiry_dt',
      'expiry',
      'expiresAt',
    ]),
    displayExpirySec,
    providerReference: pickString(nested, [
      'providerReference',
      'providerRef',
      'provider_reference',
      'bankRef',
      'rrn',
      'utr',
    ]),
    externalRef: mappedExternalRef,
    referenceId,
    raw: nested,
  };
};

const splitDateTime = (iso: string): { date: string; time: string } => {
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

export const mapStatusResponse = (
  payload: unknown,
  fallbacks: {
    txnId?: string;
    amount?: number;
    customerMobile?: string;
    providerReference?: string;
    externalRef?: string;
  } = {},
): UpiAtmStatusResult => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || root;
  const createdAt = pickString(nested, [
    'createdAt',
    'created_at',
    'initiatedAt',
  ]);
  const completedAt = pickString(nested, [
    'completedAt',
    'completed_at',
    'updatedAt',
    'settledAt',
  ]);

  const deep = asRecord(nested.data) || asRecord(nested.result);
  const statusRaw =
    pickString(deep, ['status', 'txnStatus', 'paymentStatus'], '') ||
    pickString(nested, ['status', 'txnStatus', 'paymentStatus'], 'PENDING');

  const responseMessage = pickString(nested, [
    'responseMessage',
    'message',
    'statusMessage',
    'apiMessage',
  ]);
  const remarks = pickString(nested, ['remarks', 'remark', 'description']);
  const explicitFailure = pickString(nested, [
    'failureReason',
    'failReason',
    'errorMessage',
    'reason',
  ]);
  const failedLike =
    statusRaw.trim().toUpperCase().includes('FAIL') ||
    statusRaw.trim().toUpperCase().includes('DECLIN') ||
    statusRaw.trim().toUpperCase().includes('REJECT') ||
    statusRaw.trim().toUpperCase() === 'ERROR';

  return {
    status: statusRaw,
    txnId: pickString(
      nested,
      ['txnId', 'txn_id', 'transactionId', 'transaction_id'],
      fallbacks.txnId || '',
    ),
    referenceId: pickString(
      nested,
      ['referenceId', 'reference_id', 'refId'],
      fallbacks.externalRef || '',
    ),
    providerReference: pickString(
      nested,
      ['providerReference', 'providerRef', 'provider_reference', 'bankRef'],
      fallbacks.providerReference || '',
    ),
    rrn: pickString(nested, ['rrn', 'RRN', 'utr', 'UTR', 'bankRrn']),
    amount: pickNumber(nested, ['amount', 'txnAmount'], fallbacks.amount || 0),
    customerMobile: pickString(
      nested,
      ['customerMobile', 'mobile', 'customerMobile'],
      fallbacks.customerMobile || '',
    ),
    responseMessage,
    remarks,
    walletSettlementStatus: pickString(nested, [
      'walletSettlementStatus',
      'walletStatus',
      'settlementStatus',
    ]),
    qrStatus: pickString(nested, ['qrStatus', 'qr_status'], ''),
    charges: pickNumber(nested, ['charges', 'charge', 'fee']),
    gst: pickNumber(nested, ['gst', 'GST', 'tax']),
    commission: pickNumber(nested, ['commission', 'commissionAmount']),
    transferAmount: pickNumber(nested, ['transferAmount', 'transfer_amount']),
    creditedAmount: pickNumber(nested, [
      'creditedAmount',
      'creditAmount',
      'settledAmount',
    ]),
    createdAt,
    completedAt,
    failureReason:
      explicitFailure ||
      (failedLike ? responseMessage || remarks : '') ||
      '',
    raw: nested,
  };
};

const mapHistoryItem = (raw: unknown, index: number): UpiAtmHistoryItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const createdAt = pickString(row, [
    'createdAt',
    'created_at',
    'txnDate',
    'dateTime',
  ]);
  const completedAt = pickString(row, [
    'completedAt',
    'completed_at',
    'updatedAt',
  ]);
  const { date, time } = splitDateTime(createdAt);
  const txnId = pickString(row, [
    'txnId',
    'txn_id',
    'transactionId',
    'transaction_id',
  ]);
  const referenceId = pickString(row, [
    'referenceId',
    'reference_id',
    'externalRef',
    'external_ref',
  ]);
  const id =
    pickString(row, ['id', 'historyId']) ||
    txnId ||
    referenceId ||
    `upi-atm-${index}-${createdAt}`;

  if (!id && !txnId) {
    return null;
  }

  return {
    id,
    status: pickString(row, ['status', 'txnStatus'], 'PENDING'),
    amount: pickNumber(row, ['amount', 'txnAmount', 'transactionAmount']),
    customerMobile: pickString(row, [
      'customerMobile',
      'mobile',
      'customerMobile',
    ]),
    txnId,
    referenceId,
    providerReference: pickString(row, [
      'providerReference',
      'providerRef',
      'provider_reference',
    ]),
    rrn: pickString(row, ['rrn', 'RRN', 'utr']),
    date: pickString(row, ['date'], date),
    time: pickString(row, ['time'], time),
    createdAt,
    completedAt,
    responseMessage: pickString(row, [
      'responseMessage',
      'message',
      'statusMessage',
    ]),
    remarks: pickString(row, ['remarks', 'remark', 'description']),
    walletSettlementStatus: pickString(row, [
      'walletSettlementStatus',
      'walletStatus',
      'settlementStatus',
    ]),
    qrStatus: pickString(row, ['qrStatus', 'qr_status']),
    charges: pickNumber(row, ['charges', 'charge', 'fee']),
    gst: pickNumber(row, ['gst', 'GST']),
    commission: pickNumber(row, ['commission']),
    transferAmount: pickNumber(row, ['transferAmount']),
    creditedAmount: pickNumber(row, ['creditedAmount', 'creditAmount']),
    raw: row,
  };
};

export const mapHistoryResponse = (
  payload: unknown,
  page: number,
  limit: number,
): UpiAtmHistoryPage => {
  const root = asRecord(payload);
  const listSource = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.items)
      ? (root?.items as unknown[])
      : Array.isArray(root?.transactions)
        ? (root?.transactions as unknown[])
        : Array.isArray(root?.history)
          ? (root?.history as unknown[])
          : Array.isArray(root?.data)
            ? (root?.data as unknown[])
            : [];

  const items = listSource
    .map((row, index) => mapHistoryItem(row, index))
    .filter((item): item is UpiAtmHistoryItem => Boolean(item));

  const meta = asRecord(root?.meta) || asRecord(root?.pagination) || root;
  const total = pickNumber(meta, ['total', 'totalCount', 'count'], items.length);
  const currentPage = pickNumber(meta, ['page', 'currentPage'], page);
  const pageLimit = pickNumber(meta, ['limit', 'pageSize', 'perPage'], limit);
  const hasMore =
    typeof meta?.hasMore === 'boolean'
      ? Boolean(meta.hasMore)
      : currentPage * pageLimit < total;

  return {
    items,
    page: currentPage,
    limit: pageLimit,
    total,
    hasMore,
  };
};

const dateRangeForFilter = (
  filter: UpiAtmDateFilter,
): { fromDate?: string; toDate?: string } => {
  if (filter === 'ALL') {
    return {};
  }
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (filter === 'YESTERDAY') {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  } else if (filter === 'LAST_7') {
    start.setDate(start.getDate() - 6);
  } else if (filter === 'LAST_30') {
    start.setDate(start.getDate() - 29);
  }

  return {
    fromDate: start.toISOString().slice(0, 10),
    toDate: end.toISOString().slice(0, 10),
  };
};

export const upiAtmService = {
  async generateQr(params: {
    customerMobile: string;
    amount: number;
  }): Promise<UpiAtmQrResponse> {
    try {
      const geo = await getGeoPoint();
      const externalRef = makeExternalRef('UPIATM');
      if (!params.customerMobile) {
        throw new Error('Customer mobile is required');
      }

      const payload = ServiceManager.withServiceId(
        ServiceLookup.UPI.parent,
        undefined,
        {
          latitude: geo.latitude,
          longitude: geo.longitude,
          customerMobile: params.customerMobile,
          amount: String(params.amount),
          externalRef,
        },
      );

      const raw = await upiAtmApi.generateQr(
        payload as {
          latitude: string;
          longitude: string;
          customerMobile: string;
          amount: string | number;
          externalRef: string;
          serviceId: string;
        },
      );

      const mapped = mapGenerateQrResponse(raw, params.amount, externalRef);
      if (!mapped.qrImage) {
        throw new Error('QR image missing in API response');
      }
      if (!mapped.displayExpirySec || mapped.displayExpirySec <= 0) {
        throw new Error('Invalid QR expiry received from server');
      }
      return mapped;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to generate UPI ATM QR'));
    }
  },

  async getStatus(params: {
    referenceId?: string;
    txnId?: string;
    externalRef?: string;
    providerReference?: string;
    amount?: number;
    customerMobile?: string;
    signal?: AbortSignal;
  }): Promise<UpiAtmStatusResult> {
    try {
      const referenceId = (
        params.referenceId ||
        params.externalRef ||
        ''
      ).trim();
      if (!referenceId) {
        throw new Error('Transaction referenceId is required');
      }
      const serviceId = ServiceManager.getServiceId(ServiceLookup.UPI.parent);
      const raw = await upiAtmApi.getStatus({
        referenceId,
        serviceId,
        signal: params.signal,
      });
      return mapStatusResponse(raw, {
        txnId: params.txnId,
        amount: params.amount,
        customerMobile: params.customerMobile,
        providerReference: params.providerReference,
        externalRef: referenceId,
      });
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Unable to check UPI ATM payment status'),
      );
    }
  },

  async getHistory(query: UpiAtmHistoryQuery = {}): Promise<UpiAtmHistoryPage> {
    try {
      const page = query.page ?? 1;
      const limit = query.limit ?? 100;
      const range = dateRangeForFilter(query.dateFilter || 'ALL');
      const raw = await upiAtmApi.getHistory({
        page,
        limit,
        status: query.status,
        fromDate: range.fromDate,
        toDate: range.toDate,
        search: query.search,
        signal: query.signal,
      });
      return mapHistoryResponse(raw, page, limit);
    } catch (error) {
      throw new Error(
        getErrorMessage(error, 'Unable to load UPI ATM transaction history'),
      );
    }
  },
};
