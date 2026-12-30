/** AUTH permission that skips SMS/email login OTP. Never default this to true. */
export const PERMISSION_KEYS = {
  LOGIN_WITHOUT_OTP: 'LOGIN_WITHOUT_OTP',
} as const;

export type LoginWithoutOtpRole = 'RETAILER' | 'DISTRIBUTOR' | 'MASTER_DISTRIBUTOR';

/** OTP skip applies only to these roles — never ADMIN / SUPER_ADMIN. */
export const LOGIN_WITHOUT_OTP_ROLES: readonly LoginWithoutOtpRole[] = [
  'RETAILER',
  'DISTRIBUTOR',
  'MASTER_DISTRIBUTOR',
];
