import {
  LOGIN_WITHOUT_OTP_ROLES,
  PERMISSION_KEYS,
} from '@/constants/permissions';

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

export const normalizeUserType = (value: unknown): string =>
  String(value || '')
    .trim()
    .toUpperCase();

export const isLoginWithoutOtpRole = (userType: unknown): boolean =>
  LOGIN_WITHOUT_OTP_ROLES.includes(
    normalizeUserType(userType) as (typeof LOGIN_WITHOUT_OTP_ROLES)[number],
  );

/**
 * UI skip for login OTP. Default is always false.
 * Backend still independently validates LOGIN_WITHOUT_OTP.
 */
export const canLoginWithoutOtp = (
  userType: unknown,
  allowed: unknown,
): boolean => {
  if (allowed !== true) {
    return false;
  }
  return isLoginWithoutOtpRole(userType);
};

export const pickUserTypeFromAuthUser = (user: unknown): string => {
  const record = asRecord(user);
  if (!record) {
    return '';
  }
  return normalizeUserType(record.userType || record.role);
};

/** Explicit grant objects from user-permission APIs — never treat missing as true. */
export const isLoginWithoutOtpGrant = (permission: unknown): boolean => {
  const record = asRecord(permission);
  if (!record) {
    return false;
  }
  const key = normalizeUserType(record.key || record.permission);
  if (key !== PERMISSION_KEYS.LOGIN_WITHOUT_OTP) {
    return false;
  }
  return record.isAllowed === true || record.allowed === true;
};
