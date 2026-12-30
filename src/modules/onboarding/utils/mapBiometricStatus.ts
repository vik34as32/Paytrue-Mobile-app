import type {
  RetailerBiometricStatus,
  RetailerBiometricStatusCode,
} from '@/modules/onboarding/types';

type JsonMap = Record<string, unknown>;

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (source: JsonMap | null, keys: string[], fallback = ''): string => {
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

const normalize = (value: string): string =>
  value.trim().toUpperCase().replace(/[\s-]+/g, '_');

export const toRetailerBiometricCode = (
  rawStatus: string,
): RetailerBiometricStatusCode => {
  const s = normalize(rawStatus);

  if (
    s === 'APPROVED' ||
    s === 'VERIFIED' ||
    s === 'ACTIVE' ||
    s === 'COMPLETED' ||
    s === 'SUCCESS' ||
    s.includes('APPROVED') ||
    s.includes('ALREADY_COMPLETED') ||
    s.includes('COMPLETED') ||
    s.includes('NO_ACTION')
  ) {
    return 'APPROVED';
  }

  if (
    s === 'APPROVAL_PENDING' ||
    s === 'PENDING_APPROVAL' ||
    s === 'UNDER_REVIEW' ||
    s === 'IN_REVIEW' ||
    s === 'SUBMITTED'
  ) {
    return 'APPROVAL_PENDING';
  }

  if (s === 'PENDING' || s === 'PROCESSING' || s === 'IN_PROGRESS') {
    return 'PENDING';
  }

  if (s === 'REJECTED' || s === 'FAILED' || s === 'DECLINED') {
    return 'REJECTED';
  }

  if (
    s === 'NOT_REGISTERED' ||
    s === 'UNREGISTERED' ||
    s === 'NOTYETREGISTERED' ||
    s === 'NOT_YET_REGISTERED' ||
    s === 'NOT_STARTED' ||
    s === 'REQUIRED' ||
    s === 'NOT_VERIFIED' ||
    s === 'UNVERIFIED' ||
    s === 'EXPIRED'
  ) {
    return 'NOT_REGISTERED';
  }

  return 'UNKNOWN';
};

export const mapRetailerBiometricStatus = (
  raw: JsonMap,
  apiMessage = '',
): RetailerBiometricStatus => {
  const outer =
    asRecord(raw.data) ||
    asRecord(raw.result) ||
    asRecord(raw.biometric) ||
    raw;
  // Merchant-style: data.data.status = APPROVED
  const nested = asRecord(outer.data) || asRecord(outer.result) || outer;

  const rawStatus = pickString(
    nested,
    ['status', 'biometricStatus', 'kycStatus', 'registrationStatus'],
    pickString(
      outer,
      ['status', 'biometricStatus', 'kycStatus', 'registrationStatus'],
      'UNKNOWN',
    ),
  );
  const status = toRetailerBiometricCode(rawStatus);
  const message =
    pickString(nested, ['message', 'statusMessage', 'statusDesc'], '') ||
    (typeof outer.status === 'string' &&
    toRetailerBiometricCode(String(outer.status)) === 'UNKNOWN'
      ? String(outer.status).trim()
      : '') ||
    apiMessage;
  const reason = pickString(nested, [
    'reason',
    'rejectionReason',
    'rejectReason',
    'failureReason',
  ]);
  const estimatedTime = pickString(nested, [
    'estimatedTime',
    'eta',
    'estimatedApprovalTime',
    'approvalEta',
  ], 'Usually within 24–48 hours');

  return {
    status,
    rawStatus: rawStatus || status,
    message,
    reason,
    estimatedTime,
    servicesUnlocked: status === 'APPROVED',
    raw,
  };
};

/** Map legacy merchant bio gate into retailer status codes. */
export const fromMerchantBioGate = (
  gate: string,
  statusLabel = '',
  message = '',
): RetailerBiometricStatus => {
  let status: RetailerBiometricStatusCode = 'UNKNOWN';
  switch (gate) {
    case 'approved':
      status = 'APPROVED';
      break;
    case 'approval_pending':
      status = 'APPROVAL_PENDING';
      break;
    case 'needs_outlet_register':
    case 'needs_biometric':
      status = toRetailerBiometricCode(statusLabel) === 'REJECTED'
        ? 'REJECTED'
        : 'NOT_REGISTERED';
      break;
    default:
      status = toRetailerBiometricCode(statusLabel);
  }

  return {
    status,
    rawStatus: statusLabel || status,
    message,
    reason: '',
    estimatedTime: 'Usually within 24–48 hours',
    servicesUnlocked: status === 'APPROVED',
    raw: {},
  };
};
