import { apiClient } from '@/api/api';
import { APP_CONFIG } from '@/constants/config';
import type {
  ApiResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponseData,
  LogoutPayload,
  RefreshResponseData,
  ResendLoginOtpPayload,
  ResetPasswordPayload,
  VerifyLoginOtpPayload,
  VerifyResetOtpPayload,
} from '@/types/api';

const AUTH = APP_CONFIG.AUTH_PREFIX;

export const authService = {
  login(payload: LoginPayload) {
    return apiClient.post<ApiResponse<LoginResponseData> & LoginResponseData>(
      `${AUTH}/login`,
      payload,
    );
  },

  verifyLoginOtp(payload: VerifyLoginOtpPayload) {
    return apiClient.post<ApiResponse<LoginResponseData>>(
      `${AUTH}/verify-login-otp`,
      payload,
    );
  },

  resendLoginOtp(payload: ResendLoginOtpPayload) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${AUTH}/resend-login-otp`,
      payload,
    );
  },

  forgotPassword(payload: ForgotPasswordPayload) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${AUTH}/forgot-password`,
      payload,
    );
  },

  verifyResetOtp(payload: VerifyResetOtpPayload) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${AUTH}/verify-reset-otp`,
      payload,
    );
  },

  resendOtp(mobile: string) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(`${AUTH}/resend-otp`, {
      mobile,
    });
  },

  /** Prefer for password-reset resend (same OTP channel as forgot-password). */
  resendForgotPassword(payload: ForgotPasswordPayload) {
    return authService.forgotPassword(payload);
  },

  resetPassword(payload: ResetPasswordPayload) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${AUTH}/reset-password`,
      payload,
    );
  },

  changePassword(payload: ChangePasswordPayload) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(
      `${AUTH}/change-password`,
      payload,
    );
  },

  logout(payload: LogoutPayload = {}) {
    return apiClient.post<ApiResponse<Record<string, unknown>>>(`${AUTH}/logout`, payload);
  },

  refresh(refreshToken: string) {
    return apiClient.post<ApiResponse<RefreshResponseData>>(`${AUTH}/refresh`, {
      refreshToken,
    });
  },
};
