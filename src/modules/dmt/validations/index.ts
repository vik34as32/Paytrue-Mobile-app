import { z } from 'zod';

const emptyOr = (regex: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine(value => value === '' || regex.test(value), { message });

export const mobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const aadhaarSchema = z
  .string()
  .trim()
  .regex(/^\d{12}$/, 'Enter a valid 12-digit Aadhaar number');

export const rmtSearchSchema = z.object({
  mobile: mobileSchema,
});

export const customerRegistrationSchema = z.object({
  mobile: mobileSchema,
  aadhaar: aadhaarSchema,
});

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit OTP'),
});

export const addBeneficiarySchema = z
  .object({
    accountHolderName: z
      .string()
      .trim()
      .min(3, 'Enter account holder name')
      .max(60, 'Name is too long'),
    bankId: z.string(),
    accountNumber: z
      .string()
      .trim()
      .regex(/^\d{9,18}$/, 'Enter a valid account number'),
    confirmAccountNumber: z.string().trim(),
    ifsc: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid IFSC code'),
    mobile: emptyOr(/^[6-9]\d{9}$/, 'Enter valid 10-digit mobile'),
    bankName: z.string().trim(),
    branch: z.string().trim(),
  })
  .refine(data => data.accountNumber === data.confirmAccountNumber, {
    message: 'Account numbers do not match',
    path: ['confirmAccountNumber'],
  });

export const transferMoneySchema = z.object({
  mode: z.enum(['IMPS', 'NEFT', 'RTGS']),
  amount: z
    .string()
    .trim()
    .refine(value => !Number.isNaN(Number(value)) && Number(value) >= 100, {
      message: 'Minimum transfer amount is ₹100',
    })
    .refine(value => Number(value) <= 25000, {
      message: 'Maximum transfer amount is ₹25,000',
    }),
  remarks: z.string().trim().max(50, 'Remarks must be under 50 characters').optional(),
});

export const mpinSchema = z.object({
  mpin: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter a valid 4-digit MPIN'),
});

export type RmtSearchForm = z.infer<typeof rmtSearchSchema>;
export type CustomerRegistrationForm = z.infer<typeof customerRegistrationSchema>;
export type OtpForm = z.infer<typeof otpSchema>;
export type AddBeneficiaryForm = z.infer<typeof addBeneficiarySchema>;
export type TransferMoneyForm = z.infer<typeof transferMoneySchema>;
export type MpinForm = z.infer<typeof mpinSchema>;
