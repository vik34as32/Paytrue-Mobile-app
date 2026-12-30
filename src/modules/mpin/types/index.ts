import type { ApiResponse } from '@/types/api';

export interface MpinStatus {
  isMpinCreated: boolean;
  isLocked?: boolean;
  remainingAttempts?: number | null;
  message?: string;
  raw?: Record<string, unknown>;
}

export interface CreateMpinPayload {
  mpin: string;
  confirmMpin: string;
}

export interface ChangeMpinPayload {
  oldMpin: string;
  newMpin: string;
  confirmMpin: string;
}

export interface VerifyMpinPayload {
  mpin: string;
}

export interface ForgotMpinPayload {
  mobile: string;
}

export interface VerifyForgotMpinOtpPayload {
  mobile: string;
  otp: string;
}

export interface ResetForgotMpinPayload {
  resetToken: string;
  newMpin: string;
  confirmMpin: string;
}

export interface ForgotMpinOtpResult {
  message: string;
}

export interface VerifyForgotMpinOtpResult {
  message: string;
  resetToken: string;
}

export interface MpinActionResult {
  success: boolean;
  message: string;
  raw?: Record<string, unknown>;
}

export type MpinEnvelope = ApiResponse<Record<string, unknown>> &
  Record<string, unknown>;

/** Structured verify failure — never includes the MPIN value. */
export class MpinVerifyError extends Error {
  readonly remainingAttempts: number | null;
  readonly locked: boolean;
  readonly status?: number;

  constructor(
    message: string,
    options?: {
      remainingAttempts?: number | null;
      locked?: boolean;
      status?: number;
    },
  ) {
    super(message);
    this.name = 'MpinVerifyError';
    this.remainingAttempts = options?.remainingAttempts ?? null;
    this.locked = options?.locked === true;
    this.status = options?.status;
  }
}
