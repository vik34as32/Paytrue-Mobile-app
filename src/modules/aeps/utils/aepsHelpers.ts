import { isAxiosError } from 'axios';
import { getErrorMessage } from '@/utils/error';

export class AepsApiError extends Error {
  status?: number;
  code?: string;
  referenceExpired: boolean;

  constructor(
    message: string,
    options?: { status?: number; code?: string; referenceExpired?: boolean },
  ) {
    super(message);
    this.name = 'AepsApiError';
    this.status = options?.status;
    this.code = options?.code;
    this.referenceExpired = options?.referenceExpired === true;
  }
}

const mapHttpMessage = (status?: number, fallback = ''): string => {
  switch (status) {
    case 400:
      return fallback || 'Invalid request. Please verify Aadhaar, bank and biometric data.';
    case 401:
      return fallback || 'Session expired. Please complete Merchant Login again.';
    case 403:
      return fallback || 'Merchant not active or not permitted for AEPS.';
    case 404:
      return fallback || 'AEPS service endpoint not found.';
    case 409:
      return fallback || 'Duplicate or conflicting transaction. Please try again.';
    case 422:
      return fallback || 'Validation failed. Check Aadhaar, bank IIN and biometric capture.';
    case 500:
      return fallback || 'Bank / server error. Please try again shortly.';
    case 502:
    case 503:
    case 504:
      return fallback || 'Server unavailable. Please try again.';
    default:
      return fallback || 'Something went wrong. Please try again.';
  }
};

export const toAepsApiError = (error: unknown): AepsApiError => {
  if (error instanceof AepsApiError) {
    return error;
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | { message?: string; code?: string; error?: string }
      | undefined;
    const backendMessage =
      (typeof data?.message === 'string' && data.message) ||
      (typeof data?.error === 'string' && data.error) ||
      '';
    const lower = `${backendMessage} ${error.message}`.toLowerCase();
    const referenceExpired =
      lower.includes('reference key') ||
      lower.includes('referencekey') ||
      (lower.includes('expired') && lower.includes('reference')) ||
      lower.includes('merchant login');

    if (error.code === 'ECONNABORTED' || lower.includes('timeout')) {
      return new AepsApiError('Network timeout. Please check connectivity and try again.', {
        status,
        code: error.code,
      });
    }
    if (!error.response) {
      return new AepsApiError('Network error. Unable to reach PayTrue servers.', {
        status,
        code: error.code,
      });
    }

    return new AepsApiError(mapHttpMessage(status, backendMessage), {
      status,
      code: data?.code,
      referenceExpired,
    });
  }

  const message = getErrorMessage(error, 'Something went wrong. Please try again.');
  const lower = message.toLowerCase();
  return new AepsApiError(message, {
    referenceExpired:
      lower.includes('reference key') ||
      (lower.includes('expired') && lower.includes('reference')),
  });
};

export const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

export const pickString = (
  source: Record<string, unknown> | null | undefined,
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

export const pickNumber = (
  source: Record<string, unknown> | null | undefined,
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
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return fallback;
};

/** Layers used to read PayTrue AEPS envelopes (transaction + provider.data). */
export const aepsResultLayers = (
  payload: unknown,
): Record<string, unknown>[] => {
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  const data = asRecord(root.data) || root;
  const provider = asRecord(data.provider) || asRecord(root.provider);
  const providerData = asRecord(provider?.data);
  const transaction = asRecord(data.transaction) || asRecord(root.transaction);
  return [
    root,
    data,
    transaction,
    provider,
    providerData,
    asRecord(data.result),
    asRecord(data.data),
    asRecord(root.result),
  ].filter(Boolean) as Record<string, unknown>[];
};

const normalizeStatus = (value: string): string =>
  value.trim().toUpperCase().replace(/[\s-]+/g, '_');

const STATUS_KEYS = [
  'status',
  'txnStatus',
  'transactionStatus',
  'orderStatus',
  'paymentStatus',
  'bankStatus',
] as const;

/**
 * Prefer root status fields, then nested data/result.
 * Never treat actCode/responseCode as the display status (they are often "0"/"00").
 */
export const pickTxnStatus = (payload: unknown): string => {
  const root = asRecord(payload);
  if (!root) {
    return 'UNKNOWN';
  }

  const layers = aepsResultLayers(payload);

  for (const layer of layers) {
    const status = pickString(layer, [...STATUS_KEYS]);
    if (status) {
      return status;
    }
  }

  // Fallback: InstantPay-style success codes only
  for (const layer of layers) {
    const code = pickString(layer, [
      'actCode',
      'actcode',
      'responseCode',
      'statusCode',
      'statuscode',
    ]);
    const n = code.trim().toUpperCase();
    if (n === '0' || n === '00' || n === 'TXN' || n === 'SUCCESS') {
      return 'SUCCESS';
    }
  }

  // Envelope message sometimes carries success wording
  const message = pickString(root, ['message', 'statusDesc', 'statusMessage']);
  if (/success|complet/i.test(message)) {
    return 'SUCCESS';
  }

  return 'UNKNOWN';
};

export const isSuccessAepsStatus = (status: string): boolean => {
  const normalized = normalizeStatus(status);
  if (!normalized || normalized === 'UNKNOWN') {
    return false;
  }
  if (
    normalized.includes('FAIL') ||
    normalized.includes('REJECT') ||
    normalized.includes('DECLIN') ||
    normalized.includes('CANCEL') ||
    normalized.includes('ERROR')
  ) {
    return false;
  }
  return (
    normalized === 'SUCCESS' ||
    normalized === 'SUCCESSFUL' ||
    normalized === 'COMPLETED' ||
    normalized === 'COMPLETE' ||
    normalized === 'PAID' ||
    normalized === 'SETTLED' ||
    normalized.includes('SUCCESS') ||
    normalized.includes('COMPLETE')
  );
};

export const isFailedAepsStatus = (status: string): boolean => {
  const normalized = normalizeStatus(status);
  return (
    normalized === 'FAILED' ||
    normalized === 'FAILURE' ||
    normalized === 'FAIL' ||
    normalized === 'REFUND' ||
    normalized === 'REFUNDED' ||
    normalized === 'CANCELLED' ||
    normalized === 'CANCELED' ||
    normalized === 'REJECTED' ||
    normalized === 'DECLINED' ||
    normalized.includes('FAIL') ||
    normalized.includes('REJECT') ||
    normalized.includes('DECLIN')
  );
};

export const isTerminalAepsStatus = (status: string): boolean =>
  isSuccessAepsStatus(status) || isFailedAepsStatus(status);

export const pickExternalRef = (payload: unknown, fallback = ''): string => {
  const root = asRecord(payload);
  const nested = asRecord(root?.data) || root;
  return (
    pickString(nested, [
      'externalRef',
      'externalReference',
      'reference',
      'referenceId',
      'txnId',
      'transactionId',
      'orderId',
      'ipayId',
    ]) ||
    pickString(root, [
      'externalRef',
      'externalReference',
      'reference',
      'referenceId',
      'txnId',
      'transactionId',
      'orderId',
      'ipayId',
    ]) ||
    fallback
  );
};

const REFERENCE_KEY_FIELDS = [
  'referenceKey',
  'reference_key',
  'referanceKey',
  'referance_key',
  'refKey',
  'ref_key',
  'merchantReferenceKey',
  'merchantRefKey',
  'merchantKey',
  'dailyLoginKey',
  'dailyLoginReferenceKey',
  'loginReferenceKey',
  'loginKey',
  'outletReferenceKey',
  'aepsReferenceKey',
  'ipayReferenceKey',
];

const isLikelyReferenceKey = (value: string): boolean => {
  const v = value.trim();
  if (v.length < 6) {
    return false;
  }
  if (
    /^(finger|true|false|success|failed|logged_in|active|ok|yes|no|pending)$/i.test(
      v,
    )
  ) {
    return false;
  }
  return true;
};

const walkReferenceKey = (
  source: Record<string, unknown> | null,
  depth = 0,
): string => {
  if (!source || depth > 5) {
    return '';
  }
  const direct = pickString(source, REFERENCE_KEY_FIELDS);
  if (direct && isLikelyReferenceKey(direct)) {
    return direct;
  }
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string' && isLikelyReferenceKey(value)) {
      if (/reference.?key|ref[_]?key|loginkey|daily.?login.?key/i.test(key)) {
        return value.trim();
      }
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const nested = walkReferenceKey(value as Record<string, unknown>, depth + 1);
      if (nested) {
        return nested;
      }
    }
  }
  return '';
};

export const pickReferenceKey = (payload: unknown, fallback = ''): string => {
  if (typeof payload === 'string' && isLikelyReferenceKey(payload)) {
    return payload.trim();
  }
  const root = asRecord(payload);
  if (!root) {
    return fallback;
  }
  const found = walkReferenceKey(root);
  return found || fallback;
};

/** PayTrue AEPS daily-login session id (used as merchant referenceKey on later txns). */
export const pickAepsLoginSessionKey = (payload: unknown): string => {
  const root = asRecord(payload);
  if (!root) {
    return '';
  }
  const session =
    asRecord(root.session) ||
    asRecord(asRecord(root.data)?.session) ||
    null;
  const sessionId = pickString(session, ['id', 'sessionId', 'session_id']);
  if (sessionId && isLikelyReferenceKey(sessionId)) {
    return sessionId;
  }
  return pickReferenceKey(root);
};

export const isAepsDailyLoginSuccess = (payload: unknown): boolean => {
  const root = asRecord(payload);
  if (!root) {
    return false;
  }
  const session =
    asRecord(root.session) ||
    asRecord(asRecord(root.data)?.session) ||
    null;
  const provider =
    asRecord(root.provider) ||
    asRecord(asRecord(root.data)?.provider) ||
    asRecord(session?.loginResponse) ||
    null;
  if (session?.isLoggedIn === true) {
    return true;
  }
  const actcode = pickString(provider, ['actcode', 'actCode']).toUpperCase();
  const statuscode = pickString(provider, ['statuscode', 'statusCode']).toUpperCase();
  return actcode === 'LOGGEDIN' || (statuscode === 'TXN' && actcode === 'LOGGEDIN');
};

export const todayTxnDate = (): string => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

export const pickTxnField = (
  payload: unknown,
  keys: string[],
  fallback = '',
): string => {
  for (const layer of aepsResultLayers(payload)) {
    const value = pickString(layer, keys);
    if (value) {
      return value;
    }
  }
  return fallback;
};

export const pickTxnNumber = (
  payload: unknown,
  keys: string[],
  fallback = NaN,
): number => {
  for (const layer of aepsResultLayers(payload)) {
    const value = pickNumber(layer, keys, NaN);
    if (Number.isFinite(value)) {
      return value;
    }
  }
  return fallback;
};
