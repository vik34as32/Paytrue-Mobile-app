/**
 * dmt3 remitter routing — REGISTER | BENEFICIARIES only.
 * Never returns BIOMETRIC.
 */
export type RemitterFlowRoute = 'REGISTER' | 'BENEFICIARIES' | 'VERIFY_OTP' | 'UNKNOWN';

export const resolveRemitterGetRoute = (
  found: boolean,
  status?: string,
): RemitterFlowRoute => {
  if (!found) {
    return 'REGISTER';
  }
  const s = (status || '').toUpperCase();
  if (
    s.includes('OTP') ||
    s.includes('PENDING_VERIFY')
  ) {
    return 'VERIFY_OTP';
  }
  return 'BENEFICIARIES';
};

/** Matches backend `z.string().uuid()` for remitterId query/body fields. */
export const isDmt3Uuid = (value?: string | null): value is string =>
  Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        value,
      ),
  );

export const pickRemitterId = (
  remitter?: { id?: string; customerId?: string } | null,
): string | undefined => {
  if (isDmt3Uuid(remitter?.id)) {
    return remitter.id;
  }
  if (isDmt3Uuid(remitter?.customerId)) {
    return remitter.customerId;
  }
  return undefined;
};
