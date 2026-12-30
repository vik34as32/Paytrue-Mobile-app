import { isAxiosError } from 'axios';
import type { ApiResponse } from '@/types/api';

export interface AuthApiErrorInfo {
  message: string;
  status?: number;
  remainingAttempts?: number | null;
  locked: boolean;
  expired: boolean;
  rateLimited: boolean;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const pickNumber = (
  source: Record<string, unknown> | null,
  keys: string[],
): number | null => {
  if (!source) {
    return null;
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
  return null;
};

const sanitizeAuthMessage = (
  raw: string,
  fallback: string,
  kind: 'login' | 'otp' | 'generic' = 'generic',
): string => {
  const lower = raw.toLowerCase();
  if (
    lower.includes('network error') ||
    lower.includes('econnaborted') ||
    lower.includes('failed to fetch')
  ) {
    return 'Unable to connect to the server. Please try again.';
  }
  if (kind === 'login') {
    if (
      lower.includes('invalid credential') ||
      lower.includes('incorrect password') ||
      lower.includes('wrong password') ||
      lower.includes('invalid password') ||
      lower.includes('invalid mobile') ||
      lower.includes('invalid email') ||
      lower.includes('unauthorized')
    ) {
      return 'Invalid mobile/email or password.';
    }
  }
  if (kind === 'otp') {
    if (lower.includes('expir')) {
      return 'OTP has expired. Please request a new OTP.';
    }
    if (lower.includes('invalid otp') || lower.includes('incorrect otp')) {
      return 'Invalid OTP. Please check and try again.';
    }
  }
  if (raw.length > 180) {
    return fallback;
  }
  return raw.trim() || fallback;
};

export const parseAuthApiError = (
  error: unknown,
  fallback = 'Something went wrong',
  kind: 'login' | 'otp' | 'generic' = 'generic',
): AuthApiErrorInfo => {
  if (!isAxiosError(error)) {
    return {
      message: sanitizeAuthMessage(
        error instanceof Error && error.message ? error.message : fallback,
        fallback,
        kind,
      ),
      locked: false,
      expired: false,
      rateLimited: false,
      remainingAttempts: null,
    };
  }

  if (!error.response) {
    return {
      message:
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Unable to connect to the server. Please try again.',
      locked: false,
      expired: false,
      rateLimited: false,
      remainingAttempts: null,
    };
  }

  const status = error.response.status;
  const data = error.response.data as ApiResponse & Record<string, unknown>;
  const root = asRecord(data);
  const nested = asRecord(root?.data);

  const backendMessage =
    (typeof data?.message === 'string' && data.message) ||
    (typeof nested?.message === 'string' && nested.message) ||
    '';

  const fallbackByStatus =
    status === 401
      ? kind === 'login'
        ? 'Invalid mobile/email or password.'
        : kind === 'otp'
          ? 'Invalid OTP. Please check and try again.'
          : 'Unauthorized. Please login again.'
      : status === 403
        ? 'You do not have permission to continue.'
        : status === 404
          ? 'Resource not found.'
          : status === 423
            ? 'Your account has been locked for 1 hour because of multiple invalid OTP attempts.'
            : status === 429
              ? 'Too many requests. Please wait and try again.'
              : status && status >= 500
                ? 'Server error. Please try again shortly.'
                : fallback;

  const message = sanitizeAuthMessage(
    backendMessage || fallbackByStatus,
    fallbackByStatus,
    kind,
  );

  const remainingAttempts =
    pickNumber(root, ['remainingAttempts', 'attemptsLeft', 'remaining_attempts']) ??
    pickNumber(nested, [
      'remainingAttempts',
      'attemptsLeft',
      'remaining_attempts',
    ]);

  const lower = message.toLowerCase();
  const locked =
    status === 423 ||
    lower.includes('locked') ||
    lower.includes('lock');
  const expired =
    lower.includes('expired') ||
    lower.includes('expire');
  const rateLimited = status === 429;

  return {
    message,
    status,
    remainingAttempts,
    locked,
    expired,
    rateLimited,
  };
};

const pickTokenField = (payload: unknown, keys: string[]): string => {
  const root = asRecord(payload);
  if (!root) {
    return '';
  }
  const nested = asRecord(root.data);
  for (const source of [root, nested]) {
    if (!source) {
      continue;
    }
    for (const key of keys) {
      const token = source[key];
      if (typeof token === 'string' && token.trim()) {
        return token.trim();
      }
    }
  }
  return '';
};

/** Safe unwrap helpers for login / OTP envelopes. */
export const pickLoginToken = (payload: unknown): string =>
  pickTokenField(payload, ['loginToken', 'login_token']);

export const pickMfaToken = (payload: unknown): string =>
  pickTokenField(payload, ['mfaToken', 'mfa_token', 'mfaRef', 'otpToken']);

/** Explicit session bearer — never the OTP challenge `loginToken`. */
export const pickExplicitAccessToken = (payload: unknown): string =>
  pickTokenField(payload, ['accessToken', 'access_token', 'token']);

/**
 * Session JWT after verify-login-otp.
 * PayTrue returns the bearer token as root `loginToken` (not `accessToken`).
 */
export const pickSessionAccessToken = (payload: unknown): string =>
  pickTokenField(payload, [
    'accessToken',
    'access_token',
    'token',
    'loginToken',
    'login_token',
  ]);

export const pickRefreshToken = (payload: unknown): string =>
  pickTokenField(payload, ['refreshToken', 'refresh_token']);

const OTP_FLAG_KEYS = [
  'requiresOtp',
  'otpRequired',
  'requireOtp',
  'mfaRequired',
  'verificationRequired',
  'needsOtp',
  'otpSent',
  'firstLogin',
  'isFirstLogin',
  'firstTimeLogin',
] as const;

const isTruthyFlag = (value: unknown): boolean =>
  value === true || value === 1 || value === 'true' || value === '1';

const hasOtpChallengeFlag = (payload: unknown): boolean => {
  const root = asRecord(payload);
  if (!root) {
    return false;
  }
  const nested = asRecord(root.data);
  for (const source of [root, nested]) {
    if (!source) {
      continue;
    }
    for (const key of OTP_FLAG_KEYS) {
      if (isTruthyFlag(source[key])) {
        return true;
      }
    }
  }
  return Boolean(pickMfaToken(payload));
};

/**
 * Login OTP is required when the backend says so, or when only a challenge
 * loginToken exists (no explicit accessToken / refreshToken session).
 * A nested user object must not skip OTP by itself.
 */
export const pickRequiresOtp = (payload: unknown): boolean => {
  if (hasOtpChallengeFlag(payload)) {
    return true;
  }
  const challenge = pickLoginToken(payload);
  if (!challenge) {
    return false;
  }
  const explicitAccess = pickExplicitAccessToken(payload);
  const refresh = pickRefreshToken(payload);
  return !explicitAccess && !refresh;
};
