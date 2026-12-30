import { mpinApi, type JsonMap } from '@/modules/mpin/api/mpin.api';
import {
  MpinVerifyError,
  type ChangeMpinPayload,
  type CreateMpinPayload,
  type ForgotMpinOtpResult,
  type ForgotMpinPayload,
  type MpinActionResult,
  type MpinStatus,
  type ResetForgotMpinPayload,
  type VerifyForgotMpinOtpPayload,
  type VerifyForgotMpinOtpResult,
  type VerifyMpinPayload,
} from '@/modules/mpin/types';
import { parseAuthApiError } from '@/utils/authErrors';
import { getErrorMessage } from '@/utils/error';

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (
  source: JsonMap | null | undefined,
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

const pickBool = (
  source: JsonMap | null | undefined,
  keys: string[],
): boolean | undefined => {
  if (!source) {
    return undefined;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (value === 1 || value === '1' || value === 'true' || value === 'Y') {
      return true;
    }
    if (value === 0 || value === '0' || value === 'false' || value === 'N') {
      return false;
    }
  }
  return undefined;
};

const pickNumber = (
  source: JsonMap | null | undefined,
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

const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(mapMpinError(error));
  }
};

/** User-facing MPIN errors — never include the MPIN value. */
export const mapMpinError = (error: unknown): string => {
  const message = getErrorMessage(error, 'Something went wrong. Please try again.');
  const lower = message.toLowerCase();

  if (
    lower.includes('unauthorized') ||
    lower.includes('session') ||
    lower.includes('token')
  ) {
    return 'Session expired. Please login again.';
  }
  if (lower.includes('lock') || lower.includes('blocked')) {
    return 'MPIN is locked due to too many attempts. Try again later.';
  }
  if (
    lower.includes('too many') ||
    lower.includes('attempt') ||
    lower.includes('rate limit')
  ) {
    return 'Too many attempts. Please wait and try again.';
  }
  if (
    lower.includes('incorrect') ||
    lower.includes('invalid') ||
    lower.includes('wrong') ||
    lower.includes('mismatch')
  ) {
    return 'Incorrect MPIN. Please try again.';
  }
  if (lower.includes('network') || lower.includes('internet')) {
    return 'Network error. Please check your connection.';
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return 'Request timed out. Please try again.';
  }
  if (lower.includes('500') || lower.includes('server')) {
    return 'Server error. Please try again shortly.';
  }
  return message;
};

export const mapMpinResetError = (error: unknown): string => {
  const message = getErrorMessage(error, 'Something went wrong. Please try again.');
  const lower = message.toLowerCase();

  if (lower.includes('too many') || lower.includes('rate limit')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (lower.includes('expired')) {
    return 'This code has expired. Please request a new OTP.';
  }
  if (lower.includes('invalid otp') || lower.includes('incorrect otp')) {
    return 'Incorrect OTP. Please try again.';
  }
  if (lower.includes('reset token') || lower.includes('invalid reset')) {
    return 'Reset session expired. Please start again.';
  }
  if (lower.includes('weak') || lower.includes('0000') || lower.includes('1234')) {
    return 'Choose a stronger MPIN. Avoid 0000, 1111, 1234, or 4321.';
  }
  if (lower.includes('mismatch') || lower.includes('do not match')) {
    return 'New MPIN and confirm MPIN do not match.';
  }
  if (lower.includes('network') || lower.includes('internet')) {
    return 'Network error. Please check your connection.';
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return 'Request timed out. Please try again.';
  }
  return message;
};

const mapStatus = (raw: JsonMap): MpinStatus => {
  const root = asRecord(raw) || {};
  const nested = asRecord(root.data) || root;

  const created =
    pickBool(nested, [
      'isMpinCreated',
      'mpinCreated',
      'isCreated',
      'created',
      'hasMpin',
      'mpinSet',
    ]) ??
    pickBool(root, [
      'isMpinCreated',
      'mpinCreated',
      'isCreated',
      'created',
      'hasMpin',
      'mpinSet',
    ]);

  return {
    isMpinCreated: created === true,
    isLocked:
      pickBool(nested, ['isLocked', 'locked', 'mpinLocked']) ??
      pickBool(root, ['isLocked', 'locked', 'mpinLocked']) ??
      false,
    remainingAttempts:
      pickNumber(nested, [
        'remainingAttempts',
        'attemptsLeft',
        'remaining_attempts',
      ]) ??
      pickNumber(root, [
        'remainingAttempts',
        'attemptsLeft',
        'remaining_attempts',
      ]),
    message: pickString(nested, ['message', 'statusMessage'], '') ||
      pickString(root, ['message', 'statusMessage'], ''),
    raw: root,
  };
};

const mapAction = (raw: JsonMap, fallback: string): MpinActionResult => {
  const root = asRecord(raw) || {};
  const nested = asRecord(root.data) || root;
  return {
    success: true,
    message:
      pickString(nested, ['message', 'statusMessage'], '') ||
      pickString(root, ['message', 'statusMessage'], fallback) ||
      fallback,
    raw: root,
  };
};

export const mpinService = {
  async getStatus(): Promise<MpinStatus> {
    return wrap(async () => {
      const raw = await mpinApi.getStatus();
      return mapStatus(raw);
    });
  },

  async create(payload: CreateMpinPayload): Promise<MpinActionResult> {
    return wrap(async () => {
      const raw = await mpinApi.create(payload);
      return mapAction(raw, 'MPIN created successfully');
    });
  },

  async change(payload: ChangeMpinPayload): Promise<MpinActionResult> {
    return wrap(async () => {
      const raw = await mpinApi.change(payload);
      return mapAction(raw, 'MPIN changed successfully');
    });
  },

  async verify(payload: VerifyMpinPayload): Promise<MpinActionResult> {
    try {
      const raw = await mpinApi.verify(payload);
      return mapAction(raw, 'MPIN verified');
    } catch (error) {
      const parsed = parseAuthApiError(error, 'Invalid MPIN');
      // Spec: HTTP 403 ⇒ account locked for incorrect MPIN attempts
      const locked = parsed.status === 403 || parsed.locked;
      throw new MpinVerifyError(
        locked
          ? 'Your account has been temporarily locked due to multiple incorrect MPIN attempts.'
          : 'Invalid MPIN',
        {
          remainingAttempts: parsed.remainingAttempts,
          locked,
          status: parsed.status,
        },
      );
    }
  },

  async forgotMpin(payload: ForgotMpinPayload): Promise<ForgotMpinOtpResult> {
    try {
      const raw = await mpinApi.forgot(payload);
      const root = asRecord(raw) || {};
      return {
        message:
          pickString(root, ['message'], '') || 'OTP sent successfully',
      };
    } catch (error) {
      throw new Error(mapMpinResetError(error));
    }
  },

  async verifyForgotMpinOtp(
    payload: VerifyForgotMpinOtpPayload,
  ): Promise<VerifyForgotMpinOtpResult> {
    try {
      const raw = await mpinApi.verifyForgotOtp(payload);
      const root = asRecord(raw) || {};
      const nested = asRecord(root.data) || {};
      const resetToken =
        pickString(root, ['resetToken', 'token'], '') ||
        pickString(nested, ['resetToken', 'token'], '');
      if (!resetToken) {
        throw new Error('Unable to verify OTP. Please try again.');
      }
      return {
        resetToken,
        message:
          pickString(root, ['message'], '') || 'OTP verified successfully',
      };
    } catch (error) {
      throw new Error(mapMpinResetError(error));
    }
  },

  async resetForgotMpin(
    payload: ResetForgotMpinPayload,
  ): Promise<MpinActionResult> {
    try {
      const raw = await mpinApi.resetForgot(payload);
      return mapAction(raw, 'MPIN reset successfully');
    } catch (error) {
      throw new Error(mapMpinResetError(error));
    }
  },
};
