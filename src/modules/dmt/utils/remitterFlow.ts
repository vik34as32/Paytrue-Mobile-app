import type { JsonMap } from '@/modules/dmt/api/dmt.api';

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

export type RemitterFlowRoute =
  | 'REGISTER'
  | 'BIOMETRIC'
  | 'BENEFICIARIES'
  | 'UNKNOWN';

const asBool = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1' || v === 'yes') {
      return true;
    }
    if (v === 'false' || v === '0' || v === 'no') {
      return false;
    }
  }
  return undefined;
};

const hasRemitterObject = (nested: JsonMap, root: JsonMap): boolean =>
  Boolean(
    asRecord(nested.remitter) ||
      asRecord(nested.sender) ||
      asRecord(nested.profile) ||
      asRecord(root.remitter) ||
      asRecord(root.sender),
  );

const hasBeneficiaryList = (nested: JsonMap, root: JsonMap): boolean => {
  const candidates = [
    nested.beneficiaries,
    nested.beneficiaryList,
    nested.beneList,
    root.beneficiaries,
    root.beneficiaryList,
  ];
  return candidates.some(item => Array.isArray(item) && item.length > 0);
};

const pickMessage = (nested: JsonMap, root: JsonMap): string => {
  const value = nested.message ?? nested.statusMessage ?? root.message;
  return typeof value === 'string' ? value : '';
};

export const isKycProceedMessage = (message: string): boolean => {
  const text = message.trim().toLowerCase();
  if (!text) {
    return false;
  }
  const mentionsKyc =
    text.includes('ekyc') ||
    text.includes('e-kyc') ||
    text.includes('kyc') ||
    text.includes('biometric');
  if (!mentionsKyc) {
    return false;
  }
  if (
    text.includes('kyc verified') ||
    text.includes('kyc complete') ||
    text.includes('already verified')
  ) {
    return false;
  }
  return (
    text.includes('proceed') ||
    text.includes('pending') ||
    text.includes('required') ||
    text.includes('complete') ||
    text.includes('please')
  );
};

/**
 * Map backend remitter/check response → next screen.
 * Prefer explicit backend flags — never invent remitter state.
 *
 * Rule: if remitter already exists, do NOT send user to Register.
 * Proceed to Beneficiaries (biometric only when backend explicitly requires it).
 */
export const resolveRemitterFlowRoute = (
  raw: unknown,
  nextAction: string,
): RemitterFlowRoute => {
  const root = asRecord(raw) || {};
  const nested = asRecord(root.data) || root;
  const message = pickMessage(nested, root);

  const registrationRequired =
    asBool(nested.registrationRequired) ??
    asBool(nested.needsRegistration) ??
    asBool(nested.registerRequired) ??
    asBool(root.registrationRequired);

  const ekycPending =
    asBool(nested.ekycPending) ??
    asBool(nested.eKycPending) ??
    asBool(nested.bioRequired) ??
    asBool(nested.requiresBio) ??
    asBool(nested.biometricRequired) ??
    asBool(root.ekycPending);

  const exists =
    asBool(nested.exists) ??
    asBool(nested.isRegistered) ??
    asBool(nested.registered) ??
    asBool(root.exists);

  const remitterPresent = hasRemitterObject(nested, root);
  const beneficiariesPresent = hasBeneficiaryList(nested, root);
  const alreadyRegistered =
    exists === true || remitterPresent || beneficiariesPresent;

  const action = (nextAction || '').toUpperCase();
  const wantsBiometric =
    action.includes('BIO') ||
    action.includes('EKYC') ||
    action.includes('E_KYC') ||
    (action.includes('KYC') && !action.includes('VERIFIED')) ||
    isKycProceedMessage(message);

  // Explicit registration only when backend says so AND remitter is not already there
  if (registrationRequired === true && !alreadyRegistered) {
    return 'REGISTER';
  }

  if (
    ekycPending === true ||
    isKycProceedMessage(message) ||
    (alreadyRegistered && wantsBiometric)
  ) {
    return 'BIOMETRIC';
  }

  // Existing remitter → beneficiaries (never Register / Add again)
  if (alreadyRegistered) {
    return 'BENEFICIARIES';
  }

  if (
    action.includes('REGISTER') ||
    action === 'SEND_OTP' ||
    action === 'VERIFY_OTP' ||
    action.includes('REGISTRATION')
  ) {
    return 'REGISTER';
  }

  if (wantsBiometric) {
    return 'BIOMETRIC';
  }

  if (
    action.includes('BENEFICIARY') ||
    action.includes('TRANSFER') ||
    action.includes('ACTIVE') ||
    action === 'SUCCESS' ||
    action.includes('DASHBOARD')
  ) {
    return 'BENEFICIARIES';
  }

  if (exists === false) {
    return 'REGISTER';
  }

  return 'UNKNOWN';
};
