/**
 * DMT2 remitter routing — REGISTER | BENEFICIARIES only.
 * Never returns BIOMETRIC.
 */
export type RemitterFlowRoute = 'REGISTER' | 'BENEFICIARIES' | 'UNKNOWN';

export const resolveRemitterGetRoute = (
  found: boolean,
): RemitterFlowRoute => (found ? 'BENEFICIARIES' : 'REGISTER');
