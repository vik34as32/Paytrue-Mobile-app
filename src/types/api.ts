export interface ApiErrorItem {
  field?: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  code?: string;
  data: T;
  errors?: ApiErrorItem[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  mobile?: string;
  phone?: string;
  userType?: string;
  role?: string;
  retailerId?: string;
  retailer_id?: string;
  profilePhoto?: string;
  profile_photo?: string;
  profileImage?: string;
  avatar?: string;
  avatarUrl?: string;
  walletBalance?: number;
  wallet_balance?: number;
  aepsWallet?: number;
  aeps_wallet?: number;
  aepsBalance?: number;
  wallets?: unknown;
  kycStatus?: string;
  kyc_status?: string;
  lastLogin?: string;
  last_login?: string;
  lastLoginAt?: string;
  [key: string]: unknown;
}

export interface LoginResponseData {
  accessToken?: string;
  refreshToken?: string;
  user?: AuthUser;
  loginSessionId?: string;
  /** Present when non–SUPER_ADMIN roles must complete login OTP */
  requiresOtp?: boolean;
  loginToken?: string;
  mfaToken?: string;
  permissions?: unknown[];
}

/** Root-level login OTP challenge (some backends omit nested `data`). */
export interface LoginOtpChallenge {
  requiresOtp: true;
  loginToken: string;
  mfaToken?: string;
  message?: string;
}

export interface VerifyLoginOtpPayload {
  loginToken: string;
  mfaToken?: string;
  otp: string;
}

export interface ResendLoginOtpPayload {
  loginToken: string;
  mfaToken?: string;
}

export interface RefreshResponseData {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginPayload {
  email?: string;
  mobile?: string;
  password: string;
  otp?: string;
}

export interface ForgotPasswordPayload {
  email?: string;
  mobile?: string;
}

export interface VerifyResetOtpPayload {
  email?: string;
  mobile?: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email?: string;
  mobile?: string;
  otp: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LogoutPayload {
  refreshToken?: string;
  loginSessionId?: string;
}
