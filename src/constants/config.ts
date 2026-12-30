export const APP_CONFIG = {
  API_BASE_URL: 'https://apis.paytrue.co.in',
  AUTH_PREFIX: '/api/v1/auth',
  REQUEST_TIMEOUT_MS: 30000,
  OTP_LENGTH: 6,
  OTP_RESEND_SECONDS: 60,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@paytrue/access_token',
  REFRESH_TOKEN: '@paytrue/refresh_token',
  LOGIN_TOKEN: '@paytrue/login_token',
  MFA_TOKEN: '@paytrue/mfa_token',
  PENDING_LOGIN_IDENTIFIER: '@paytrue/pending_login_identifier',
  PENDING_LOGIN_METHOD: '@paytrue/pending_login_method',
  USER: '@paytrue/user',
  PROFILE: '@paytrue/profile',
  REMEMBER_ME: '@paytrue/remember_me',
  ROLE: '@paytrue/role',
  SERVICE_MASTER: '@paytrue/service_master',
} as const;
