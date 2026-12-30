/** Dynamic KYC status helpers – never assume fixed UI labels from backend. */

const VERIFIED_HINTS = [
  'VERIFIED',
  'APPROVED',
  'ACTIVE',
  'SUCCESS',
  'COMPLETED',
  'DONE',
];

const BIO_REQUIRED_HINTS = [
  'PENDING',
  'APPROVAL_PENDING',
  'REJECTED',
  'NOT_VERIFIED',
  'UNVERIFIED',
  'SUBMITTED',
  'IN_PROGRESS',
  'INPROGRESS',
  'FAILED',
  'EXPIRED',
];

const normalize = (value: string): string =>
  value.trim().toUpperCase().replace(/[\s-]+/g, '_');

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const pickStatusString = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  if (typeof value === 'boolean') {
    return value ? 'VERIFIED' : 'PENDING';
  }
  return null;
};

/** Extract best-effort KYC status string from unknown API payload shapes. */
export const extractKycStatus = (payload: unknown): string => {
  const root = asRecord(payload);
  if (!root) {
    if (Array.isArray(payload) && payload.length) {
      return extractKycStatus(payload[0]);
    }
    return 'UNKNOWN';
  }

  const direct =
    pickStatusString(root.status) ||
    pickStatusString(root.kycStatus) ||
    pickStatusString(root.kyc_status) ||
    pickStatusString(root.overallStatus) ||
    pickStatusString(root.overall_status) ||
    pickStatusString(root.verificationStatus) ||
    pickStatusString(root.verification_status);

  if (direct) {
    return direct;
  }

  const nested =
    asRecord(root.kyc) ||
    asRecord(root.profile) ||
    asRecord(root.user) ||
    asRecord(root.data);

  if (nested) {
    const nestedStatus = extractKycStatus(nested);
    if (nestedStatus !== 'UNKNOWN') {
      return nestedStatus;
    }
  }

  const docs = root.documents ?? root.items ?? root.list;
  if (Array.isArray(docs) && docs.length) {
    const statuses = docs
      .map(item => extractKycStatus(item))
      .filter(item => item !== 'UNKNOWN')
      .map(normalize);

    if (statuses.some(item => VERIFIED_HINTS.includes(item))) {
      return 'VERIFIED';
    }
    if (statuses.length) {
      return statuses[0];
    }
  }

  return 'UNKNOWN';
};

export const isKycVerified = (status: string): boolean => {
  const normalized = normalize(status);
  return VERIFIED_HINTS.includes(normalized);
};

export const requiresBiometric = (status: string): boolean => {
  if (isKycVerified(status)) {
    return false;
  }
  const normalized = normalize(status);
  if (normalized === 'UNKNOWN' || normalized === '') {
    // Safe default: require bio when status cannot be confirmed as verified
    return true;
  }
  return BIO_REQUIRED_HINTS.includes(normalized) || !isKycVerified(normalized);
};

/** Terminal transaction statuses – matched dynamically from API strings. */
export const isTerminalTxnStatus = (status: string): boolean => {
  const normalized = normalize(status);
  if (
    [
      'SUCCESS',
      'SUCCESSFUL',
      'COMPLETED',
      'FAILED',
      'FAILURE',
      'FAIL',
      'REFUND',
      'REFUNDED',
      'CANCELLED',
      'CANCELED',
      'REJECTED',
    ].includes(normalized)
  ) {
    return true;
  }
  return (
    normalized.includes('SUCCESS') ||
    normalized.includes('COMPLETE') ||
    normalized.includes('FAIL') ||
    normalized.includes('REJECT') ||
    normalized.includes('CANCEL') ||
    normalized.includes('REFUND')
  );
};

export const isSuccessTxnStatus = (status: string): boolean => {
  const normalized = normalize(status);
  if (['SUCCESS', 'SUCCESSFUL', 'COMPLETED'].includes(normalized)) {
    return true;
  }
  if (
    normalized.includes('FAIL') ||
    normalized.includes('REJECT') ||
    normalized.includes('CANCEL') ||
    normalized.includes('REFUND')
  ) {
    return false;
  }
  return normalized.includes('SUCCESS') || normalized.includes('COMPLETE');
};
