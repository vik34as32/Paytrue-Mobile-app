import { z } from 'zod';
import { RTGS_MIN_AMOUNT } from '@/modules/dmt2/types';

const emptyOr = (regex: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine(value => value === '' || regex.test(value), { message });

export const mobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const rmtSearchSchema = z.object({
  mobile: mobileSchema,
});

export const customerRegistrationSchema = z.object({
  mobile: mobileSchema,
  name: z.string().trim().max(80, 'Name is too long').optional().or(z.literal('')),
  email: emptyOr(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    'Enter a valid email address',
  ).optional(),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,8}$/, 'Enter a valid OTP'),
});

export const addBeneficiarySchema = z
  .object({
    accountHolderName: z
      .string()
      .trim()
      .min(3, 'Enter account holder name')
      .max(60, 'Name is too long'),
    bankId: z.string().optional(),
    accountNumber: z
      .string()
      .trim()
      .regex(/^[\dA-Za-z]{6,32}$/, 'Enter a valid account number (6–32 chars)'),
    confirmAccountNumber: z.string().trim(),
    ifsc: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid IFSC code'),
    accountType: z.enum(['SAVING', 'CURRENT', '1', '2']),
    mobile: emptyOr(/^[6-9]\d{9}$/, 'Enter valid 10-digit mobile'),
    email: emptyOr(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Enter a valid email address',
    ),
    bankName: z.string().trim().optional(),
    branch: z.string().trim().optional(),
  })
  .refine(data => data.accountNumber === data.confirmAccountNumber, {
    message: 'Account numbers do not match',
    path: ['confirmAccountNumber'],
  });

export const transferMoneySchema = z
  .object({
    mode: z.enum(['IMPS', 'NEFT', 'RTGS']),
    amount: z
      .string()
      .trim()
      .refine(value => !Number.isNaN(Number(value)) && Number(value) > 0, {
        message: 'Enter a valid amount greater than zero',
      }),
    remarks: z
      .string()
      .trim()
      .max(10, 'Remarks must be under 10 characters')
      .optional(),
  })
  .superRefine((data, ctx) => {
    const amount = Number(data.amount);
    if (data.mode === 'RTGS' && amount < RTGS_MIN_AMOUNT) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'RTGS minimum amount is ₹2,00,000',
      });
    }
    if ((data.mode === 'IMPS' || data.mode === 'NEFT') && amount < 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Minimum transfer amount is ₹100',
      });
    }
  });

export const mpinSchema = z.object({
  mpin: z
    .string()
    .trim()
    .regex(/^\d{4}$|^\d{6}$/, 'Enter a valid 4 or 6-digit MPIN'),
});

export type RmtSearchForm = z.infer<typeof rmtSearchSchema>;
export type CustomerRegistrationForm = z.infer<
  typeof customerRegistrationSchema
>;
export type OtpForm = z.infer<typeof otpSchema>;
export type AddBeneficiaryForm = z.infer<typeof addBeneficiarySchema>;
export type TransferMoneyForm = z.infer<typeof transferMoneySchema>;
export type MpinForm = z.infer<typeof mpinSchema>;
