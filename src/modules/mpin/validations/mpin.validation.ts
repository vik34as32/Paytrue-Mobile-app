import { z } from 'zod';

const digitsOnly = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must contain only numbers`);

const mpinLengthRefine = (value: string, ctx: z.RefinementCtx, label: string) => {
  if (value.length !== 4 && value.length !== 6) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${label} must be 4 or 6 digits`,
    });
  }
};

export const WEAK_MPINS = ['0000', '1111', '1234', '4321'] as const;

export const createMpinSchema = z
  .object({
    mpin: digitsOnly('MPIN'),
    confirmMpin: digitsOnly('Confirm MPIN'),
  })
  .superRefine((values, ctx) => {
    mpinLengthRefine(values.mpin, ctx, 'MPIN');
    mpinLengthRefine(values.confirmMpin, ctx, 'Confirm MPIN');
    if (
      values.mpin.length === values.confirmMpin.length &&
      values.mpin !== values.confirmMpin
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmMpin'],
        message: 'MPINs do not match',
      });
    }
  });

export type CreateMpinForm = z.infer<typeof createMpinSchema>;

export const changeMpinSchema = z
  .object({
    oldMpin: digitsOnly('Current MPIN'),
    newMpin: digitsOnly('New MPIN'),
    confirmMpin: digitsOnly('Confirm MPIN'),
  })
  .superRefine((values, ctx) => {
    mpinLengthRefine(values.oldMpin, ctx, 'Current MPIN');
    mpinLengthRefine(values.newMpin, ctx, 'New MPIN');
    mpinLengthRefine(values.confirmMpin, ctx, 'Confirm MPIN');

    if (
      values.oldMpin &&
      values.newMpin &&
      values.oldMpin === values.newMpin
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['newMpin'],
        message: 'New MPIN must be different from current MPIN',
      });
    }

    if (
      values.newMpin.length === values.confirmMpin.length &&
      values.newMpin !== values.confirmMpin
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmMpin'],
        message: 'Confirm MPIN must match new MPIN',
      });
    }
  });

export type ChangeMpinForm = z.infer<typeof changeMpinSchema>;

export const verifyMpinSchema = z
  .object({
    mpin: digitsOnly('MPIN'),
  })
  .superRefine((values, ctx) => {
    mpinLengthRefine(values.mpin, ctx, 'MPIN');
  });

export type VerifyMpinForm = z.infer<typeof verifyMpinSchema>;

const indianMobile = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const forgotMpinMobileSchema = z.object({
  mobile: indianMobile,
});

export type ForgotMpinMobileForm = z.infer<typeof forgotMpinMobileSchema>;

export const forgotMpinOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be exactly 6 digits'),
});

export type ForgotMpinOtpForm = z.infer<typeof forgotMpinOtpSchema>;

export const resetForgotMpinSchema = z
  .object({
    newMpin: z
      .string()
      .trim()
      .regex(/^\d{4}$/, 'MPIN must be exactly 4 digits')
      .refine(value => !WEAK_MPINS.includes(value as (typeof WEAK_MPINS)[number]), {
        message: 'Choose a stronger MPIN. Avoid 0000, 1111, 1234, or 4321.',
      }),
    confirmMpin: z
      .string()
      .trim()
      .regex(/^\d{4}$/, 'Confirm MPIN must be exactly 4 digits'),
  })
  .superRefine((values, ctx) => {
    if (values.newMpin !== values.confirmMpin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmMpin'],
        message: 'Confirm MPIN must match new MPIN',
      });
    }
  });

export type ResetForgotMpinForm = z.infer<typeof resetForgotMpinSchema>;

/** Digits-only sanitize — never log the value. */
export const sanitizeMpinDigits = (value: string, maxLength = 6): string =>
  value.replace(/\D/g, '').slice(0, maxLength);

export const isValidMpinLength = (value: string): boolean =>
  value.length === 4 || value.length === 6;
