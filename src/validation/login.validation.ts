import { z } from 'zod';

export const mobileLoginSchema = z.object({
  countryCode: z.string().min(1),
  mobile: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number')
    .max(10, 'Enter a valid 10-digit mobile number')
    .regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password is too long'),
  rememberMe: z.boolean(),
});

export const emailLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password is too long'),
  rememberMe: z.boolean(),
});

export const forgotPasswordSchema = z
  .object({
    method: z.enum(['mobile', 'email']),
    email: z.string().trim().optional(),
    mobile: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.method === 'mobile') {
      if (!data.mobile || !/^[6-9]\d{9}$/.test(data.mobile)) {
        ctx.addIssue({
          code: 'custom',
          path: ['mobile'],
          message: 'Enter a valid Indian mobile number',
        });
      }
      return;
    }

    if (!data.email) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Email is required',
      });
      return;
    }

    if (!z.string().email().safeParse(data.email).success) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Enter a valid email address',
      });
    }
  });

export const otpSchema = z.object({
  otp: z
    .string()
    .trim()
    .length(6, 'Enter the 6-digit OTP')
    .regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

const passwordRules = z
  .string()
  .min(8, 'Minimum 8 characters')
  .max(64, 'Password is too long')
  .regex(/[A-Z]/, 'Add at least one uppercase letter')
  .regex(/[a-z]/, 'Add at least one lowercase letter')
  .regex(/[0-9]/, 'Add at least one number')
  .regex(/[^A-Za-z0-9]/, 'Add at least one special character');

export const resetPasswordSchema = z
  .object({
    otp: z
      .string()
      .trim()
      .length(6, 'Enter the 6-digit OTP')
      .regex(/^\d{6}$/, 'OTP must be 6 digits'),
    password: passwordRules,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordRules,
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different',
    path: ['newPassword'],
  });

export type MobileLoginSchema = z.infer<typeof mobileLoginSchema>;
export type EmailLoginSchema = z.infer<typeof emailLoginSchema>;
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type OtpSchema = z.infer<typeof otpSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
